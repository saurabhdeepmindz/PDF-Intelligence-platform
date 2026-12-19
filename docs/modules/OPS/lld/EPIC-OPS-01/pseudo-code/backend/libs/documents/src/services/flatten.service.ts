/**
 * @file    flatten.service.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The business rules of flatten and sanitise. In plain words: a tenant chooses which clean-up actions to apply to a document; the platform checks the request, queues the work and writes an audit entry; the result is a new document and the worker reports what it removed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/flatten.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-007
 * @ac       AC-OPS-25, AC-OPS-26, AC-OPS-27, AC-OPS-28, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-24
 * @subtask  ST-OPS01-007-BE-02
 */


import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import { unusable } from '../operations/merge-split-rules';
import { checkFlatten } from '../operations/flatten-rules';
import type { DocumentOperationsRepository } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { OperationSupport } from './operation-support';
import type { OperationAccepted } from './operation-support';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * FlattenService
 * Holds the business rules of the story.
 * In plain words: flatten forms and annotations into the page and remove metadata, scripts and hidden content, as the caller chooses; the cleaned file is a new document.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-007; contracts API-DOC-24
 * @story    US-OPS01-007
 * @contract API-DOC-24
 * @ac       AC-OPS-25, AC-OPS-26, AC-OPS-27, AC-OPS-28, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @owasp   A01 AC-SEC-OPS-01
 * @owasp   A03 AC-SEC-OPS-02
 * @owasp   A09 AC-SEC-OPS-04
 */
export class FlattenService {
  private readonly gate: OperationSupport;

  constructor(operations: DocumentOperationsRepository, private readonly documents: Pick<SingleFileUploadRepository, 'find'>, tenants: TenantStatusPort, audit: AuditPort, idempotency: IdempotencyPort) {
    this.gate = new OperationSupport(operations, tenants, audit, idempotency);
  }

  /** @contract API-DOC-24 @ac AC-OPS-25, AC-OPS-26, AC-OPS-27, AC-OPS-28 */
  async flattenDocument(caller: Caller, documentId: string, input: unknown, key?: string): Promise<OperationAccepted> {
    await this.gate.allowed(caller, 'flatten');
    return this.gate.once(caller, 'flatten', key, async () => {
      const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
      if (!doc) throw await this.gate.refused(caller, 'flatten', 'NOT_FOUND');
      const ok = await this.gate.checked(caller, 'flatten', () => checkFlatten(input));
      const why = unusable(doc.status);
      if (why) throw await this.gate.refused(caller, 'flatten', 'VALIDATION_FAILED', [{ field: 'document_id', problem: why }]);
      const done = await this.gate.queue(caller, 'flatten', [doc.id], { actions: ok.actions, ...(ok.title ? { title: ok.title } : {}) }, { actions: ok.actions });
      return { ...done, actions: ok.actions };
    });
  }
}
