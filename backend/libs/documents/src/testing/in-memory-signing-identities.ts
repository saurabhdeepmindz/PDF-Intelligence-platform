/**
 * @file    in-memory-signing-identities.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * In-memory store of signing identities, for tests of the services. In plain words: the same rules as the database store (the tenant on every read, a name or a certificate once per tenant).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/testing/in-memory-signing-identities.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-03
 */


import type { SigningIdentitiesRepository, SigningIdentityRow } from '../repositories/signing-identities';

export class InMemorySigningIdentities implements SigningIdentitiesRepository {
  readonly rows: SigningIdentityRow[] = [];
  async save(row: SigningIdentityRow): Promise<SigningIdentityRow> {
    if (this.rows.some((r) => r.tenantId === row.tenantId && (r.name === row.name || r.fingerprint === row.fingerprint))) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'name', problem: 'or its certificate is already kept for this tenant' }] });
    this.rows.push({ ...row });
    return { ...row };
  }
  async list(tenantId: string): Promise<SigningIdentityRow[]> { return this.rows.filter((r) => r.tenantId === tenantId).sort((a, b) => a.name.localeCompare(b.name)).map((r) => ({ ...r })); }
  async find(tenantId: string, id: string): Promise<SigningIdentityRow | undefined> { const r = this.rows.find((x) => x.tenantId === tenantId && x.id === id); return r ? { ...r } : undefined; }
  async remove(tenantId: string, id: string): Promise<boolean> {
    const at = this.rows.findIndex((r) => r.tenantId === tenantId && r.id === id);
    if (at < 0) return false;
    this.rows.splice(at, 1);
    return true;
  }
}
