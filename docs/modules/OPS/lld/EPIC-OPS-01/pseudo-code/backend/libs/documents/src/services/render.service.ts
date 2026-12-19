/**
 * @file    render.service.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The business rules of page pictures. In plain words: a tenant asks for the picture of a page, a range or the whole document; the platform checks the request, reuses an earlier identical request instead of rendering again, and otherwise queues the work.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/render.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-009
 * @ac       AC-OPS-33, AC-OPS-34, AC-OPS-35, AC-OPS-36, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-17
 * @subtask  ST-OPS01-009-BE-02
 */


import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import { unusable } from '../operations/merge-split-rules';
import { checkRender } from '../operations/render-rules';
import type { DocumentOperationsRepository } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { OperationSupport } from './operation-support';
import type { OperationAccepted } from './operation-support';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * RenderService
 * Holds the business rules of the story.
 * In plain words: ask for page pictures or thumbnails in PNG, JPEG or WebP at a chosen resolution; the same request made again is answered from the first one (the pictures are kept for reuse).
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-009; contracts API-DOC-17
 * @story    US-OPS01-009
 * @contract API-DOC-17
 * @ac       AC-OPS-33, AC-OPS-34, AC-OPS-35, AC-OPS-36, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @owasp   A01 AC-SEC-OPS-01
 * @owasp   A03 AC-SEC-OPS-02
 * @owasp   A09 AC-SEC-OPS-04
 */
export class RenderService {
  private readonly gate: OperationSupport;

  constructor(private readonly operations: DocumentOperationsRepository, private readonly documents: Pick<SingleFileUploadRepository, 'find'>, tenants: TenantStatusPort, audit: AuditPort, idempotency: IdempotencyPort) {
    this.gate = new OperationSupport(operations, tenants, audit, idempotency);
  }

  /** @contract API-DOC-17 @ac AC-OPS-33, AC-OPS-34, AC-OPS-35, AC-OPS-36 */
  async renderPages(caller: Caller, documentId: string, pageText: string, query?: Record<string, string>): Promise<OperationAccepted> {
    await this.gate.allowed(caller, 'render');
    const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
    if (!doc) throw await this.gate.refused(caller, 'render', 'NOT_FOUND');
    const why = unusable(doc.status);
    if (why) throw await this.gate.refused(caller, 'render', 'VALIDATION_FAILED', [{ field: 'document_id', problem: why }]);
    const ok = await this.gate.checked(caller, 'render', () => checkRender(pageText, query, doc.pageCount));
    const shown = { pages: ok.pages, format: ok.format, ...(ok.dpi ? { dpi: ok.dpi } : {}), ...(ok.width ? { width: ok.width } : {}) };
    const earlier = await this.operations.findRender(caller.tenantId, doc.id, ok.key);
    if (earlier) return { jobId: earlier.id, state: earlier.state, ...shown };
    const params = { render_key: ok.key, first_page: ok.first, last_page: ok.last, ...shown };
    const done = await this.gate.queue(caller, 'render', [doc.id], params, { ...shown, first_page: ok.first, last_page: ok.last });
    return { ...done, state: 'queued', ...shown };
  }
}
