/**
 * @file    compression-optimisation.service.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The business rules of compression. In plain words: a tenant asks to shrink one of its documents at a quality level; the platform checks the document, says the size before, queues the request for the worker (which reports the size after) and keeps the original unless the caller asks to replace it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/compression-optimisation.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-003
 * @ac       AC-OPS-09, AC-OPS-10, AC-OPS-11, AC-OPS-12, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-21
 * @subtask  ST-OPS01-003-BE-02
 */


import type { RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import { checkCompress } from '../operations/compression-rules';
import { unusable } from '../operations/merge-split-rules';
import type { DocumentOperationsRepository } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { OperationSupport } from './operation-support';
import type { OperationAccepted } from './operation-support';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * CompressionOptimisationService
 * Holds the business rules of the story.
 * In plain words: shrink a PDF by compressing its content and downsampling its images, and prepare it for fast viewing on the web. The size before is known now; the size after comes with the result.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-003; contracts API-DOC-21
 * @story    US-OPS01-003
 * @contract API-DOC-21
 * @ac       AC-OPS-09, AC-OPS-10, AC-OPS-11, AC-OPS-12, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @owasp   A01 AC-SEC-OPS-01
 * @owasp   A03 AC-SEC-OPS-02
 * @owasp   A09 AC-SEC-OPS-04
 */
export class CompressionOptimisationService {
  private readonly gate: OperationSupport;

  constructor(operations: DocumentOperationsRepository, private readonly documents: Pick<SingleFileUploadRepository, 'find'>, tenants: TenantStatusPort, private readonly validator: RequestValidator, audit: AuditPort, idempotency: IdempotencyPort) {
    this.gate = new OperationSupport(operations, tenants, audit, idempotency);
  }

  /** @contract API-DOC-21 @ac AC-OPS-09, AC-OPS-10, AC-OPS-11, AC-OPS-12 */
  async compressDocument(caller: Caller, documentId: string, input: unknown, key?: string): Promise<OperationAccepted> {
    await this.gate.allowed(caller, 'compress');
    return this.gate.once(caller, 'compress', key, async () => {
      const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
      if (!doc) throw await this.gate.refused(caller, 'compress', 'NOT_FOUND');
      const ok = await this.gate.checked(caller, 'compress', () => checkCompress(this.validator, input));
      const why = unusable(doc.status);
      if (why) throw await this.gate.refused(caller, 'compress', 'VALIDATION_FAILED', [{ field: 'document_id', problem: why }]);
      const params = { quality: ok.quality, web_optimise: ok.webOptimise, replace_original: ok.replaceOriginal, size_before_bytes: doc.sizeBytes };
      const done = await this.gate.queue(caller, 'compress', [doc.id], params, { quality: ok.quality, web_optimise: ok.webOptimise, replace_original: ok.replaceOriginal, size_before_bytes: doc.sizeBytes });
      return { ...done, sizeBeforeBytes: doc.sizeBytes };
    });
  }
}
