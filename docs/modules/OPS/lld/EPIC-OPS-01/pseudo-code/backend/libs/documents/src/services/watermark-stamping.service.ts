/**
 * @file    watermark-stamping.service.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The business rules of watermarking and stamping. In plain words: a tenant asks to put stamps on the pages of one of its documents; the platform checks the stamps and the pages, queues the request for the worker, says how many pages will be stamped, and the result becomes a new document, so the original stays as it is.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/watermark-stamping.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-004
 * @ac       AC-OPS-13, AC-OPS-14, AC-OPS-15, AC-OPS-16, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-22
 * @subtask  ST-OPS01-004-BE-02
 */


import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import { unusable } from '../operations/merge-split-rules';
import { checkWatermark, pagesToStamp, stampsAsKept } from '../operations/watermark-rules';
import type { DocumentOperationsRepository } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { OperationSupport } from './operation-support';
import type { OperationAccepted } from './operation-support';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * WatermarkStampingService
 * Holds the business rules of the story.
 * In plain words: add text or image watermarks, headers, footers, page numbers and Bates numbers to the pages of a PDF; the stamped file is a new document.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-004; contracts API-DOC-22
 * @story    US-OPS01-004
 * @contract API-DOC-22
 * @ac       AC-OPS-13, AC-OPS-14, AC-OPS-15, AC-OPS-16, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @owasp   A01 AC-SEC-OPS-01
 * @owasp   A03 AC-SEC-OPS-02
 * @owasp   A09 AC-SEC-OPS-04
 */
export class WatermarkStampingService {
  private readonly gate: OperationSupport;

  constructor(operations: DocumentOperationsRepository, private readonly documents: Pick<SingleFileUploadRepository, 'find'>, tenants: TenantStatusPort, audit: AuditPort, idempotency: IdempotencyPort) {
    this.gate = new OperationSupport(operations, tenants, audit, idempotency);
  }

  /** @contract API-DOC-22 @ac AC-OPS-13, AC-OPS-14, AC-OPS-15, AC-OPS-16 */
  async watermarkDocument(caller: Caller, documentId: string, input: unknown, key?: string): Promise<OperationAccepted> {
    await this.gate.allowed(caller, 'watermark');
    return this.gate.once(caller, 'watermark', key, async () => {
      const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
      if (!doc) throw await this.gate.refused(caller, 'watermark', 'NOT_FOUND');
      const ok = await this.gate.checked(caller, 'watermark', () => checkWatermark(input));
      const why = unusable(doc.status);
      if (why) throw await this.gate.refused(caller, 'watermark', 'VALIDATION_FAILED', [{ field: 'document_id', problem: why }]);
      const stamped = await this.gate.checked(caller, 'watermark', () => pagesToStamp(ok.pages, doc.pageCount));
      const params = { stamps: stampsAsKept(ok.stamps), ...(ok.pages ? { pages: ok.pages } : {}), ...(ok.title ? { title: ok.title } : {}), pages_stamped: stamped };
      const done = await this.gate.queue(caller, 'watermark', [doc.id], params, { stamps: ok.stamps.length, kinds: ok.stamps.map((s) => s.kind), pages_stamped: stamped });
      return { ...done, pagesStamped: stamped };
    });
  }
}
