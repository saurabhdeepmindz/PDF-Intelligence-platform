/**
 * @file    contract.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The contract of the store of the data types of a tenant. In plain words: what is kept for a data type a tenant added to the detection list; every read carries the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/redaction-types/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-03
 */


export interface RedactionTypeRow { id: string; tenantId: string; name: string; label: string; mask: string; createdBy: string; createdAt: Date }
export interface RedactionTypesRepository {
  /** Keep a new type; a name already used by this tenant is refused as VALIDATION_FAILED on the field name. */
  save(row: RedactionTypeRow): Promise<RedactionTypeRow>;
  /** The types of this tenant by name (at most 100). */
  list(tenantId: string): Promise<RedactionTypeRow[]>;
}
