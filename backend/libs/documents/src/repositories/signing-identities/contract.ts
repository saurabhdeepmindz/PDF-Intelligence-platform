/**
 * @file    contract.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The contract of the store of signing identities. In plain words: what is kept for each identity a tenant signs with (the certificate and the key, which is kept sealed); every read carries the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/signing-identities/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-03
 */


export interface SigningIdentityRow {
  id: string; tenantId: string; name: string; provider: string; subject: string; issuer: string; fingerprint: string; notAfter: Date;
  certificatePem: string; sealedKey: string; createdBy: string; createdAt: Date;
}
export interface SigningIdentitiesRepository {
  /** Keep a new identity; a name or a certificate already kept for this tenant is refused as VALIDATION_FAILED. */
  save(row: SigningIdentityRow): Promise<SigningIdentityRow>;
  /** The identities of this tenant by name (at most 100). */
  list(tenantId: string): Promise<SigningIdentityRow[]>;
  find(tenantId: string, id: string): Promise<SigningIdentityRow | undefined>;
  /** Take one away; false when the tenant has no such identity. */
  remove(tenantId: string, id: string): Promise<boolean>;
}
