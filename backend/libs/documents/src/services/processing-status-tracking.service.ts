/**
 * @file    processing-status-tracking.service.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Rules of the processing status. In plain words: a tenant asks for the status of one of its documents and gets the status, how far processing has come, a readable reason when it failed and the time of every change; another tenant document is not found.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/services/processing-status-tracking.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-009
 * @ac       AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-11
 * @subtask  ST-ING01-009-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { DocumentStatus } from '../document-rules';
import type { ProcessingStatusTrackingRepository, StatusEvent } from '../repositories/processing-status-tracking';
import type { StandardReport } from '../validation/conformance-rules';
import { extractionPathFor } from '../validation/profiling-rules';
import type { DocumentClass } from '../validation/profiling-rules';
import { STATUS_RULES, isFinal, statusOfJob } from '../status-rules';

export interface DocumentStatusView {
  documentId: string; status: DocumentStatus; reason?: string; progressPercent: number; stepsDone: number; stepsTotal: number; updatedAt: Date; history: StatusEvent[];
  /** The kind of PDF, how it was decided, the way text is taken from it, and for a mixed file the class of each page. */
  classification?: { value: string; source: string; extractionPath: string; pages?: string[] };
  /** One entry for each standard checked: whether it is met and every rule that is not, with the pages affected. */
  conformance?: StandardReport[];
}
const ROLES = new Set(['A1', 'A2', 'A4']);
const MAX_HISTORY = 100;

/**
 * ProcessingStatusTrackingService
 * Holds the business rules of the story.
 * In plain words: the status follows the job of the document; a change is written once, with its time, and a finished document keeps its status.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-009; contracts API-DOC-11
 * @story    US-ING01-009
 * @contract API-DOC-11
 * @ac       AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @owasp   A01 AC-SEC-ING-01
 * @owasp   A03 AC-SEC-ING-02
 * @owasp   A09 AC-SEC-ING-04
 */
export class ProcessingStatusTrackingService {
  constructor(private readonly repo: ProcessingStatusTrackingRepository, private readonly validator: RequestValidator, private readonly audit: AuditPort) {}

  /** @contract API-DOC-11 @ac AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41 */
  async getDocumentStatus(caller: Caller, params: unknown): Promise<DocumentStatusView> {
    if (!ROLES.has(caller.role)) await this.refuse(caller, 'FORBIDDEN');
    const p = await this.checked(caller, () => this.validator.validate(STATUS_RULES.path, params) as { document_id: string });
    const doc = await this.repo.find(caller.tenantId, p.document_id);
    if (!doc) return this.refuse(caller, 'NOT_FOUND', p.document_id);
    const job = doc.jobId ? await this.repo.jobProgress(caller.tenantId, doc.jobId) : undefined;
    const seen = job ? statusOfJob(job) : undefined;
    let status = doc.status;
    let reason = doc.statusReason;
    if (seen && !isFinal(doc.status) && seen.status !== doc.status) {
      await this.repo.recordStatus(caller.tenantId, doc.id, seen.status, seen.reason);
      status = seen.status;
      reason = seen.reason;
    }
    const numbers = seen ?? { progressPercent: 0, stepsDone: 0, stepsTotal: 0 };
    const history = (await this.repo.history(caller.tenantId, doc.id)).slice(-MAX_HISTORY);
    return {
      documentId: doc.id, status, reason: status === 'Failed' || status === 'Quarantined' ? reason : undefined,
      progressPercent: status === 'Completed' ? 100 : numbers.progressPercent, stepsDone: numbers.stepsDone, stepsTotal: numbers.stepsTotal,
      updatedAt: history.length ? history[history.length - 1].at : doc.updatedAt, history,
      ...(doc.conformance ? { conformance: doc.conformance } : {}),
      ...(doc.classification ? { classification: { value: doc.classification, source: doc.classificationSource ?? 'detected', extractionPath: extractionPathFor(doc.classification as DocumentClass), ...(doc.pageClasses ? { pages: doc.pageClasses } : {}) } } : {}),
    };
  }

  private async refuse(caller: Caller, code: string, targetId?: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', ...(targetId ? { targetId } : {}), detail: { code } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }
}
