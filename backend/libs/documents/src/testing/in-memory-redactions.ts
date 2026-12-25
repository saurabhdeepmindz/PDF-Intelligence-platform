/**
 * @file    in-memory-redactions.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * In-memory stores of redactions and of data types, for tests of the services. In plain words: the same rules as the database stores (the tenant on every read, one name once per tenant).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/testing/in-memory-redactions.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-05
 */


import type { Decision, RedactionItem, RedactionRow, RedactionsRepository } from '../repositories/redactions';
import type { RedactionTypeRow, RedactionTypesRepository } from '../repositories/redaction-types';

export class InMemoryRedactions implements RedactionsRepository {
  readonly rows: RedactionRow[] = [];
  async save(row: RedactionRow): Promise<RedactionRow> { this.rows.push({ ...row, items: row.items.map((i) => ({ ...i })) }); return row; }
  async find(tenantId: string, documentId: string, id: string): Promise<RedactionRow | undefined> { return this.rows.find((r) => r.id === id && r.tenantId === tenantId && r.documentId === documentId); }
  async addItems(tenantId: string, documentId: string, id: string, items: RedactionItem[]): Promise<RedactionRow | undefined> {
    const r = await this.find(tenantId, documentId, id);
    if (!r || r.status !== 'proposed') return undefined;
    r.items.push(...items); r.itemCount += items.length;
    return r;
  }
  async decide(tenantId: string, documentId: string, id: string, changes: Decision[]): Promise<RedactionRow | undefined> {
    const r = await this.find(tenantId, documentId, id);
    if (!r || r.status !== 'proposed') return undefined;
    for (const c of changes) { const i = r.items.find((x) => x.id === c.id); if (i) { i.decision = c.decision; i.decidedBy = c.by; i.decidedAt = c.at; } }
    return r;
  }
  async claim(tenantId: string, documentId: string, id: string): Promise<boolean> {
    const r = await this.find(tenantId, documentId, id);
    if (!r || r.status !== 'proposed') return false;
    r.status = 'applying';
    return true;
  }
  async release(tenantId: string, documentId: string, id: string): Promise<void> { const r = await this.find(tenantId, documentId, id); if (r && r.status === 'applying') r.status = 'proposed'; }
  async finish(tenantId: string, documentId: string, id: string, applied: { version: number; by: string; at: Date }): Promise<RedactionRow | undefined> {
    const r = await this.find(tenantId, documentId, id);
    if (!r || r.status !== 'applying') return undefined;
    Object.assign(r, { status: 'applied', appliedVersion: applied.version, appliedBy: applied.by, appliedAt: applied.at });
    return r;
  }
}

export class InMemoryRedactionTypes implements RedactionTypesRepository {
  readonly rows: RedactionTypeRow[] = [];
  async save(row: RedactionTypeRow): Promise<RedactionTypeRow> {
    if (this.rows.some((r) => r.tenantId === row.tenantId && r.name === row.name)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'name', problem: 'is already used by a type of this tenant' }] });
    this.rows.push({ ...row });
    return { ...row };
  }
  async list(tenantId: string): Promise<RedactionTypeRow[]> { return this.rows.filter((r) => r.tenantId === tenantId).sort((a, b) => a.name.localeCompare(b.name)).map((r) => ({ ...r })); }
}
