/**
 * @file    merge-split.service.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The business rules of merge and split. In plain words: a tenant names its own documents to join, or one document and how to cut it; the platform checks the request against the documents, queues it for the worker, and the sources stay unchanged.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/merge-split.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-001
 * @ac       AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-18, API-DOC-19
 * @subtask  ST-OPS01-001-BE-02
 */


import type { RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import { MAX_PARTS, checkMerge, checkSplit, partsOf, resolveRanges, unusable } from '../operations/merge-split-rules';
import type { DocumentOperationsRepository, OperationKind } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';

export interface OperationAccepted { jobId: string }
const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * MergeSplitService
 * Holds the business rules of the story.
 * In plain words: merge joins several documents in the order given; split cuts one by page ranges, every N pages or a size limit. The results are new documents made by the worker; the sources are never changed.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-001; contracts API-DOC-18, API-DOC-19
 * @story    US-OPS01-001
 * @contract API-DOC-18, API-DOC-19
 * @ac       AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @owasp   A01 AC-SEC-OPS-01
 * @owasp   A03 AC-SEC-OPS-02
 * @owasp   A09 AC-SEC-OPS-04
 */
export class MergeSplitService {
  constructor(
    private readonly operations: DocumentOperationsRepository,
    private readonly documents: Pick<SingleFileUploadRepository, 'find'>,
    private readonly tenants: TenantStatusPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
  ) {}

  /** @contract API-DOC-18 @ac AC-OPS-01, AC-OPS-03, AC-SEC-OPS-02, AC-SEC-OPS-04 */
  async mergeDocuments(caller: Caller, input: unknown, key?: string): Promise<OperationAccepted> {
    await this.allowed(caller, 'merge');
    return this.once(caller, 'merge', key, async () => {
      const ok = await this.checked(caller, 'merge', () => checkMerge(this.validator, input));
      const reasons: { field: string; problem: string }[] = [];
      for (const [i, id] of ok.documentIds.entries()) {
        const d = await this.documents.find(caller.tenantId, id);
        if (!d) throw await this.refused(caller, 'merge', 'NOT_FOUND');
        const why = unusable(d.status);
        if (why) reasons.push({ field: `document_ids[${i}]`, problem: why });
      }
      if (reasons.length) throw await this.refused(caller, 'merge', 'VALIDATION_FAILED', reasons);
      return this.queue(caller, 'merge', ok.documentIds, { ...(ok.title ? { title: ok.title } : {}) }, { sources: ok.documentIds.length });
    });
  }

  /** @contract API-DOC-19 @ac AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-02, AC-SEC-OPS-04 */
  async splitDocument(caller: Caller, documentId: string, input: unknown, key?: string): Promise<OperationAccepted> {
    await this.allowed(caller, 'split');
    return this.once(caller, 'split', key, async () => {
      const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
      if (!doc) throw await this.refused(caller, 'split', 'NOT_FOUND');
      const ok = await this.checked(caller, 'split', () => checkSplit(this.validator, input));
      await this.checked(caller, 'split', () => {
        const why = unusable(doc.status);
        if (why) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'document_id', problem: why }] });
        if (ok.mode === 'ranges') resolveRanges(ok.ranges, doc.pageCount);
        if (ok.mode === 'every_pages' && doc.pageCount !== undefined && partsOf(doc.pageCount, ok.pages) > MAX_PARTS) {
          throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'every_pages', problem: `would make more than ${MAX_PARTS} parts` }] });
        }
      });
      const params = ok.mode === 'ranges' ? { mode: ok.mode, ranges: ok.ranges } : ok.mode === 'every_pages' ? { mode: ok.mode, every_pages: ok.pages } : { mode: ok.mode, max_mb: ok.megabytes };
      return this.queue(caller, 'split', [doc.id], params, { mode: ok.mode });
    });
  }

  private async queue(caller: Caller, kind: OperationKind, sourceIds: string[], params: Record<string, unknown>, detail: Record<string, unknown>): Promise<OperationAccepted> {
    const op = await this.operations.save({ id: globalThis.crypto.randomUUID(), tenantId: caller.tenantId, kind, sourceIds, params, requestedBy: caller.userId });
    await this.audit.write({ actorId: caller.userId, action: `document.${kind}_requested`, tenantId: caller.tenantId, result: 'success', targetId: op.id, detail: { ...detail, source_ids: sourceIds } });
    return { jobId: op.id };
  }

  private once<T>(caller: Caller, kind: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:${kind}:${key}`, run) : run();
  }

  private async allowed(caller: Caller, kind: string): Promise<void> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, kind, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) throw await this.refused(caller, kind, 'TRANSITION_REFUSED');
  }

  private async checked<T>(caller: Caller, kind: string, check: () => T | Promise<T>): Promise<T> {
    try { return await check(); } catch (e) {
      if ((e as Error).message === 'VALIDATION_FAILED') throw await this.refused(caller, kind, 'VALIDATION_FAILED', (e as { fields?: { field: string; problem: string }[] }).fields);
      throw e;
    }
  }

  /** Records the refusal (the code and the operation, never the request) and returns the error to throw. */
  private async refused(caller: Caller, kind: string, code: string, fields?: { field: string; problem: string }[]): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: kind } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
