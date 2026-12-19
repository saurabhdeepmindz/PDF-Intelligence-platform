/**
 * @file    pdfa.service.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The business rules of PDF/A conversion. In plain words: a tenant chooses the PDF/A level for a document; the platform checks the request, queues the work and writes an audit entry; the result is a new document linked to its source and the worker reports what it had to change.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/pdfa.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-008
 * @ac       AC-OPS-29, AC-OPS-30, AC-OPS-31, AC-OPS-32, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-37
 * @subtask  ST-OPS01-007-BE-02
 */


import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import { unusable } from '../operations/merge-split-rules';
import { checkPdfa } from '../operations/pdfa-rules';
import type { DocumentOperationsRepository } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { OperationSupport } from './operation-support';
import type { OperationAccepted } from './operation-support';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * PdfaService
 * Holds the business rules of the story.
 * In plain words: convert a PDF to the archival PDF/A level the caller chooses; the converted file is a new document and the source is not changed.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-008; contracts API-DOC-37
 * @story    US-OPS01-008
 * @contract API-DOC-37
 * @ac       AC-OPS-29, AC-OPS-30, AC-OPS-31, AC-OPS-32, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @owasp   A01 AC-SEC-OPS-01
 * @owasp   A03 AC-SEC-OPS-02
 * @owasp   A09 AC-SEC-OPS-04
 */
export class PdfaService {
  private readonly gate: OperationSupport;

  constructor(operations: DocumentOperationsRepository, private readonly documents: Pick<SingleFileUploadRepository, 'find'>, tenants: TenantStatusPort, audit: AuditPort, idempotency: IdempotencyPort) {
    this.gate = new OperationSupport(operations, tenants, audit, idempotency);
  }

  /** @contract API-DOC-37 @ac AC-OPS-29, AC-OPS-30, AC-OPS-31, AC-OPS-32 */
  async convertToPdfa(caller: Caller, documentId: string, input: unknown, key?: string): Promise<OperationAccepted> {
    await this.gate.allowed(caller, 'pdfa');
    return this.gate.once(caller, 'pdfa', key, async () => {
      const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
      if (!doc) throw await this.gate.refused(caller, 'pdfa', 'NOT_FOUND');
      const ok = await this.gate.checked(caller, 'pdfa', () => checkPdfa(input));
      const why = unusable(doc.status);
      if (why) throw await this.gate.refused(caller, 'pdfa', 'VALIDATION_FAILED', [{ field: 'document_id', problem: why }]);
      const done = await this.gate.queue(caller, 'pdfa', [doc.id], { level: ok.level, ...(ok.title ? { title: ok.title } : {}) }, { level: ok.level });
      return { ...done, level: ok.level };
    });
  }
}
