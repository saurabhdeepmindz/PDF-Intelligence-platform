/**
 * @file    contract.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The contract of the store of the certificate authorities a tenant trusts. In plain words: what is kept for each authority; every read carries the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/trusted-authorities/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-03
 */


export interface TrustedAuthorityRow { id: string; tenantId: string; name: string; subject: string; fingerprint: string; pem: string; notAfter: Date; createdBy: string; createdAt: Date }
export interface TrustedAuthoritiesRepository {
  /** Keep a new authority; a name or a certificate already kept for this tenant is refused as VALIDATION_FAILED. */
  save(row: TrustedAuthorityRow): Promise<TrustedAuthorityRow>;
  /** The authorities of this tenant by name (at most 100). */
  list(tenantId: string): Promise<TrustedAuthorityRow[]>;
  /** Take one away; false when the tenant has no such authority. */
  remove(tenantId: string, id: string): Promise<boolean>;
}
