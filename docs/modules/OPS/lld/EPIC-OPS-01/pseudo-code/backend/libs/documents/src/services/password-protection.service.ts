/**
 * @file    password-protection.service.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The business rules of password protection. In plain words: a tenant asks to encrypt a document, open an encrypted one or set print, copy and edit rights; the platform checks the request, locks the passwords with the platform key, queues the work and never writes a password to the audit entry; the result is a new document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/services/password-protection.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-005
 * @ac       AC-OPS-17, AC-OPS-18, AC-OPS-19, AC-OPS-20, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-23
 * @subtask  ST-OPS01-005-BE-02
 */


import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import { unusable } from '../operations/merge-split-rules';
import { checkProtect } from '../operations/protect-rules';
import type { DocumentOperationsRepository } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { OperationSupport } from './operation-support';
import type { OperationAccepted } from './operation-support';
import type { SecretSealer } from './secret-sealer';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * PasswordProtectionService
 * Holds the business rules of the story.
 * In plain words: encrypt a PDF with a password, open one with its password, and set what readers may do. A password is sealed with the platform key, kept only until the worker has used it, and never written to a log or to the audit entry.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-005; contracts API-DOC-23
 * @story    US-OPS01-005
 * @contract API-DOC-23
 * @ac       AC-OPS-17, AC-OPS-18, AC-OPS-19, AC-OPS-20, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @owasp   A01 AC-SEC-OPS-01
 * @owasp   A03 AC-SEC-OPS-02
 * @owasp   A09 AC-SEC-OPS-04
 */
export class PasswordProtectionService {
  private readonly gate: OperationSupport;

  constructor(operations: DocumentOperationsRepository, private readonly documents: Pick<SingleFileUploadRepository, 'find'>, tenants: TenantStatusPort, audit: AuditPort, idempotency: IdempotencyPort, private readonly sealer: SecretSealer) {
    this.gate = new OperationSupport(operations, tenants, audit, idempotency);
  }

  /** @contract API-DOC-23 @ac AC-OPS-17, AC-OPS-18, AC-OPS-19, AC-OPS-20 */
  async protectDocument(caller: Caller, documentId: string, input: unknown, key?: string): Promise<OperationAccepted> {
    await this.gate.allowed(caller, 'protect');
    return this.gate.once(caller, 'protect', key, async () => {
      const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
      if (!doc) throw await this.gate.refused(caller, 'protect', 'NOT_FOUND');
      const ok = await this.gate.checked(caller, 'protect', () => checkProtect(input));
      const why = unusable(doc.status);
      if (why) throw await this.gate.refused(caller, 'protect', 'VALIDATION_FAILED', [{ field: 'document_id', problem: why }]);
      const sealed: Record<string, string> = {};
      for (const [name, v] of [['user_password', ok.userPassword], ['owner_password', ok.ownerPassword], ['password', ok.password]] as const) if (v !== undefined) sealed[name] = this.sealer.seal(v);
      const rights = ok.action === 'decrypt' ? undefined : ok.permissions;
      const done = await this.gate.queue(caller, 'protect', [doc.id], { action: ok.action, sealed, ...(rights ? { permissions: rights } : {}) }, { action: ok.action, ...(rights ? { permissions: rights } : {}), has_owner_key: ok.ownerPassword !== undefined });
      return { ...done, action: ok.action };
    });
  }
}
