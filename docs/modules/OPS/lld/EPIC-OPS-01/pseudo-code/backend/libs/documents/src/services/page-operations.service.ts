/**
 * @file    page-operations.service.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The business rules of page operations. In plain words: a tenant sends a list of steps for one of its documents (rotate, delete, extract, reorder, crop, insert); the platform checks each step against the page count it will meet, says how many pages the result will have, queues the request for the worker and leaves the source unchanged.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/page-operations.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-002
 * @ac       AC-OPS-05, AC-OPS-06, AC-OPS-07, AC-OPS-08, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-20
 * @subtask  ST-OPS01-002-BE-02
 */


import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import { MAX_STEPS, checkPageSteps, followSteps, insertSources, stepsAsKept } from '../operations/page-operations-rules';
import { unusable } from '../operations/merge-split-rules';
import type { DocumentOperationsRepository } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { OperationSupport } from './operation-support';
import type { OperationAccepted, Problem } from './operation-support';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * PageOperationsService
 * Holds the business rules of the story.
 * In plain words: rotate, delete, extract, reorder, crop and insert pages, several in one request and in the order given; the answer says the new page count.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-002; contracts API-DOC-20
 * @story    US-OPS01-002
 * @contract API-DOC-20
 * @ac       AC-OPS-05, AC-OPS-06, AC-OPS-07, AC-OPS-08, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @owasp   A01 AC-SEC-OPS-01
 * @owasp   A03 AC-SEC-OPS-02
 * @owasp   A09 AC-SEC-OPS-04
 */
export class PageOperationsService {
  private readonly gate: OperationSupport;

  constructor(operations: DocumentOperationsRepository, private readonly documents: Pick<SingleFileUploadRepository, 'find'>, tenants: TenantStatusPort, audit: AuditPort, idempotency: IdempotencyPort) {
    this.gate = new OperationSupport(operations, tenants, audit, idempotency);
  }

  /** @contract API-DOC-20 @ac AC-OPS-05, AC-OPS-06, AC-OPS-07, AC-OPS-08 */
  async changePages(caller: Caller, documentId: string, input: unknown, key?: string): Promise<OperationAccepted> {
    await this.gate.allowed(caller, 'pages');
    return this.gate.once(caller, 'pages', key, async () => {
      const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
      if (!doc) throw await this.gate.refused(caller, 'pages', 'NOT_FOUND');
      const steps = await this.gate.checked(caller, 'pages', () => checkPageSteps(input));
      const counts = new Map<string, number | undefined>();
      const reasons: Problem[] = [];
      const own = unusable(doc.status);
      if (own) reasons.push({ field: 'document_id', problem: own });
      for (const id of insertSources(steps)) {
        const d = await this.documents.find(caller.tenantId, id);
        if (!d) throw await this.gate.refused(caller, 'pages', 'NOT_FOUND');
        const why = unusable(d.status);
        if (why) reasons.push({ field: `steps[${steps.findIndex((s) => s.action === 'insert' && s.documentId === id)}].document_id`, problem: why });
        counts.set(id, d.pageCount);
      }
      if (reasons.length) throw await this.gate.refused(caller, 'pages', 'VALIDATION_FAILED', reasons);
      const after = await this.gate.checked(caller, 'pages', () => followSteps(steps, doc.pageCount, counts));
      const done = await this.gate.queue(caller, 'pages', [doc.id, ...insertSources(steps)], { steps: stepsAsKept(steps), pages_before: doc.pageCount, pages_after: after }, { steps: steps.length, actions: steps.map((s) => s.action), pages_before: doc.pageCount, pages_after: after });
      return { ...done, pagesAfter: after };
    });
  }
}
export { MAX_STEPS };
