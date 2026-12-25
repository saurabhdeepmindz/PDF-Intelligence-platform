/**
 * @file    in-memory-trusted-authorities.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * In-memory store of trusted authorities, for tests of the services. In plain words: the same rules as the database store (the tenant on every read, a name or a certificate once per tenant).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/testing/in-memory-trusted-authorities.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-03
 */


import type { TrustedAuthoritiesRepository, TrustedAuthorityRow } from '../repositories/trusted-authorities';

export class InMemoryTrustedAuthorities implements TrustedAuthoritiesRepository {
  readonly rows: TrustedAuthorityRow[] = [];
  async save(row: TrustedAuthorityRow): Promise<TrustedAuthorityRow> {
    if (this.rows.some((r) => r.tenantId === row.tenantId && (r.name === row.name || r.fingerprint === row.fingerprint))) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'name', problem: 'or its certificate is already kept for this tenant' }] });
    this.rows.push({ ...row });
    return { ...row };
  }
  async list(tenantId: string): Promise<TrustedAuthorityRow[]> { return this.rows.filter((r) => r.tenantId === tenantId).sort((a, b) => a.name.localeCompare(b.name)).map((r) => ({ ...r })); }
  async remove(tenantId: string, id: string): Promise<boolean> {
    const at = this.rows.findIndex((r) => r.tenantId === tenantId && r.id === id);
    if (at < 0) return false;
    this.rows.splice(at, 1);
    return true;
  }
}
