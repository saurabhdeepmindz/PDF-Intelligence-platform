/**
 * @file    in-memory-statements.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Test stand-in of the statement records. In plain words: the same questions answered from lists in memory, with the same refusal of a second statement for a month.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-007
 * @ac       AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-07, API-USG-08
 * @subtask  ST-USG01-007-BE-03
 */


import type { AdjustmentLine, StatementLine } from '../statement-rules';
import type { AdjustmentRecord, StatementPage, StatementRecord, StatementsTx, UsageReportsExportRepository } from '../repositories/usage-reports-export';

export class InMemoryStatements implements UsageReportsExportRepository {
  statements: StatementRecord[] = [];
  tenants = new Set<string>();
  now: () => Date = () => new Date();
  failAdjustment = false;
  private n = 0;
  async inTransaction<T>(work: (tx: StatementsTx) => Promise<T>): Promise<T> {
    const before = this.statements.map((s) => ({ ...s, adjustments: [...s.adjustments] }));
    try { return await work({ kind: 'statements-tx' }); } catch (e) { this.statements = before; throw e; }
  }
  async issue(_tx: StatementsTx, s: { tenantId: string; period: string; lines: StatementLine[] }): Promise<StatementRecord | undefined> {
    if (this.statements.some((x) => x.tenantId === s.tenantId && x.period === s.period)) return undefined;
    const made: StatementRecord = { id: `00000000-0000-4000-9500-${String(++this.n).padStart(12, '0')}`, tenantId: s.tenantId, period: s.period, lines: s.lines, issuedAt: this.now(), adjustments: [] };
    this.statements.push(made);
    return made;
  }
  async find(id: string): Promise<StatementRecord | undefined> { return this.statements.find((s) => s.id === id); }
  async addAdjustment(_tx: StatementsTx, a: { statementId: string; lines: AdjustmentLine[]; reason: string }): Promise<AdjustmentRecord> {
    if (this.failAdjustment) throw new Error('DISK_FULL');
    const s = this.statements.find((x) => x.id === a.statementId) as StatementRecord;
    const made: AdjustmentRecord = { id: `00000000-0000-4000-9600-${String(++this.n).padStart(12, '0')}`, statementId: a.statementId, lines: a.lines, reason: a.reason, issuedAt: this.now() };
    s.adjustments.push(made);
    return made;
  }
  async list(o: { tenantId?: string; period?: string; limit: number; cursor?: string }): Promise<StatementPage> {
    const all = this.statements.filter((s) => (!o.tenantId || s.tenantId === o.tenantId) && (!o.period || s.period === o.period)).sort((a, b) => b.period.localeCompare(a.period) || a.tenantId.localeCompare(b.tenantId) || a.id.localeCompare(b.id));
    const start = o.cursor ? all.findIndex((s) => s.id === Buffer.from(o.cursor as string, 'base64url').toString('utf8')) + 1 : 0;
    const items = all.slice(start, start + o.limit);
    return { items, nextCursor: start + o.limit < all.length ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async forExport(o: { tenantId?: string; period: string }): Promise<StatementRecord[]> { return this.statements.filter((s) => s.period === o.period && (!o.tenantId || s.tenantId === o.tenantId)); }
  async tenantExists(tenantId: string): Promise<boolean> { return this.tenants.has(tenantId); }
}
