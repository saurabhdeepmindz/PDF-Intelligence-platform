/**
 * @file    digital-signature-verification.service.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The business rules of the check of digital signatures. In plain words: reads the stored file of a document of the caller's own tenant, checks every signature in it against the authorities the tenant trusts and answers per signature: who, when, valid or not and why. Nothing is kept; the file is never changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/digital-signature-verification.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30
 * @subtask  ST-RDX01-003-BE-01
 */


import { X509Certificate } from 'crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { DocumentStoragePort } from '../document-ports';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { TrustedAuthoritiesRepository } from '../repositories/trusted-authorities';
import { verifySignatures } from '../signatures/verify-signatures';
import type { Verified } from '../signatures/verify-signatures';
import { refusing } from './content-refusal';
import { REDACTION_ROLES } from './pii-sensitive-data-detection.service';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export interface SignatureAnswer extends Verified { documentId: string; version: number; checkedAt: Date; authorities: number }

/**
 * DigitalSignatureVerificationService
 * Holds the business rules of the verification of digital signatures.
 * In plain words: a signature is called valid only when the file is as it was signed, the signer's key made it and a certificate authority the tenant trusts stands behind the signer; the audit trail records numbers only. Revocation of certificates is not checked.
 *
 * @rtm      epic EPIC-RDX-01; stories US-RDX01-003; contracts API-DOC-30
 * @story    US-RDX01-003
 * @contract API-DOC-30
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-14
 * @owasp   A01 AC-SEC-RDX-01
 * @owasp   A02 AC-SEC-RDX-02
 * @owasp   A09 AC-SEC-RDX-04
 */
export class DigitalSignatureVerificationService {
  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly storage: Pick<DocumentStoragePort, 'read'>,
    private readonly authorities: TrustedAuthoritiesRepository,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-DOC-30 @ac AC-RDX-11, AC-RDX-12, AC-RDX-14 */
  async verify(caller: Caller, params: unknown): Promise<SignatureAnswer> {
    if (!REDACTION_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const id = (params as { document_id?: unknown } | null)?.document_id;
    if (typeof id !== 'string' || !UUID.test(id)) throw new Error('NOT_FOUND');
    const doc = await this.documents.find(caller.tenantId, id);
    if (!doc) throw new Error('NOT_FOUND');
    return refusing(this.audit, caller, async () => {
      const bytes = await this.storage.read(caller.tenantId, doc.repairedStorageKey ?? doc.storageKey);
      const trusted: X509Certificate[] = [];
      const rows = await this.authorities.list(caller.tenantId);
      for (const r of rows) { try { trusted.push(new X509Certificate(r.pem)); } catch { /* an authority whose certificate cannot be read trusts nothing */ } }
      const at = this.now();
      const out = verifySignatures(bytes, trusted, at);
      const count = (s: string): number => out.signatures.filter((x) => x.status === s).length;
      await this.audit.write({ actorId: caller.userId, action: 'signatures.verified', tenantId: caller.tenantId, result: 'success', targetId: doc.id, detail: { signatures: out.signatures.length, valid: count('valid'), invalid: count('invalid') + count('changed') } });
      return { ...out, documentId: doc.id, version: doc.version ?? 1, checkedAt: at, authorities: trusted.length };
    });
  }
}
