/**
 * @file    outline.service.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The business rules of bookmarks and outline. In plain words: a tenant sets the bookmarks of a document or asks for them to be generated from its detected structure; the platform checks the request and the pages, queues the work and writes an audit entry; the result is a new document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/outline.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-006
 * @ac       AC-OPS-21, AC-OPS-22, AC-OPS-23, AC-OPS-24, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-25
 * @subtask  ST-OPS01-006-BE-02
 */


import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import { unusable } from '../operations/merge-split-rules';
import { checkOutline, checkOutlinePages } from '../operations/outline-rules';
import type { DocumentOperationsRepository } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { OperationSupport } from './operation-support';
import type { OperationAccepted } from './operation-support';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * OutlineService
 * Holds the business rules of the story.
 * In plain words: set the bookmarks and outline of a PDF, or have them generated from the structure the platform detects; generated bookmarks are marked as generated; the result is a new document.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-006; contracts API-DOC-25
 * @story    US-OPS01-006
 * @contract API-DOC-25
 * @ac       AC-OPS-21, AC-OPS-22, AC-OPS-23, AC-OPS-24, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @owasp   A01 AC-SEC-OPS-01
 * @owasp   A03 AC-SEC-OPS-02
 * @owasp   A09 AC-SEC-OPS-04
 */
export class OutlineService {
  private readonly gate: OperationSupport;

  constructor(operations: DocumentOperationsRepository, private readonly documents: Pick<SingleFileUploadRepository, 'find'>, tenants: TenantStatusPort, audit: AuditPort, idempotency: IdempotencyPort) {
    this.gate = new OperationSupport(operations, tenants, audit, idempotency);
  }

  /** @contract API-DOC-25 @ac AC-OPS-21, AC-OPS-22, AC-OPS-23, AC-OPS-24 */
  async setOutline(caller: Caller, documentId: string, input: unknown, key?: string): Promise<OperationAccepted> {
    await this.gate.allowed(caller, 'outline');
    return this.gate.once(caller, 'outline', key, async () => {
      const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
      if (!doc) throw await this.gate.refused(caller, 'outline', 'NOT_FOUND');
      const ok = await this.gate.checked(caller, 'outline', () => checkOutline(input));
      const why = unusable(doc.status);
      if (why) throw await this.gate.refused(caller, 'outline', 'VALIDATION_FAILED', [{ field: 'document_id', problem: why }]);
      await this.gate.checked(caller, 'outline', () => checkOutlinePages(ok.bookmarks, doc.pageCount));
      const generated = ok.mode === 'generate';
      const params = generated ? { mode: ok.mode, max_level: ok.maxLevel, generated: true } : { mode: ok.mode, generated: false, bookmarks: ok.bookmarks };
      const done = await this.gate.queue(caller, 'outline', [doc.id], params, generated ? { mode: ok.mode, max_level: ok.maxLevel } : { mode: ok.mode, bookmarks: ok.bookmarks.length, deepest_level: Math.max(0, ...ok.bookmarks.map((m) => m.level)) });
      return { ...done, mode: ok.mode, ...(generated ? {} : { bookmarks: ok.bookmarks.length }) };
    });
  }
}
