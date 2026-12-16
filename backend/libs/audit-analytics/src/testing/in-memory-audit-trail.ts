/**
 * @file    in-memory-audit-trail.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * A stand-in of the audit trail store for tests.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AUD01-004
 * @ac       AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03, AC-SEC-PADM-18-04, AC-SEC-PADM-18-05, AC-SEC-TADM-18-01, AC-SEC-TADM-18-02, AC-SEC-TADM-18-03, AC-SEC-TADM-18-04, AC-SEC-TADM-18-05
 * @contract API-AUD-01, API-AUD-02
 * @subtask  ST-AUD01-004-BE-03
 */


import type { AuditFilter } from '../audit-trail-rules';
import type { AuditRecord } from '../services/audit-writer.service';
import type { AuditEventPage, AuditTrailRepository, StoredAuditEvent } from '../repositories/audit-trail';

export class InMemoryAuditTrail implements AuditTrailRepository {
  readonly rows: StoredAuditEvent[] = [];
  tenants = new Set<string>();
  private n = 0;
  private last(t: string): StoredAuditEvent | undefined { return [...this.rows].reverse().find((r) => r.tenantId === t); }
  async tail(t: string): Promise<string | undefined> { return this.last(t)?.hash; }
  async append(r: AuditRecord, expected: string | undefined): Promise<boolean> {
    if (this.last(r.tenantId)?.hash !== expected) return false;
    this.n += 1;
    this.rows.push({ ...r, id: `00000000-0000-4000-8000-${String(this.n).padStart(12, '0')}` });
    return true;
  }
  async countRecentFailures(t: string, a: string, since: number): Promise<number> { return this.rows.filter((r) => r.tenantId === t && r.actorId === a && r.result !== 'success' && r.at >= since).length; }
  private pick(f: AuditFilter): StoredAuditEvent[] {
    return this.rows.filter((r) => (!f.tenantId || r.tenantId === f.tenantId) && (!f.actorId || r.actorId === f.actorId) && (!f.action || r.action.startsWith(f.action))
      && (!f.result || r.result === f.result) && (!f.targetId || r.targetId === f.targetId) && (f.fromMs === undefined || r.at >= f.fromMs) && (f.toMs === undefined || r.at <= f.toMs));
  }
  async search(f: AuditFilter & { limit: number; cursor?: string }): Promise<AuditEventPage> {
    const all = this.pick(f).sort((a, b) => b.at - a.at || (a.id < b.id ? 1 : -1));
    let from = 0;
    if (f.cursor) {
      const at = Buffer.from(f.cursor, 'base64url').toString('utf8');
      if (!/^\d+:[0-9a-f-]{36}$/.test(at)) throw new Error('CURSOR_INVALID');
      from = all.findIndex((r) => `${r.at}:${r.id}` === at) + 1;
    }
    const items = all.slice(from, from + f.limit);
    const more = from + f.limit < all.length;
    return { items, nextCursor: more ? Buffer.from(`${items[items.length - 1].at}:${items[items.length - 1].id}`).toString('base64url') : undefined };
  }
  async forExport(f: AuditFilter, max: number): Promise<StoredAuditEvent[]> { return this.pick(f).sort((a, b) => a.at - b.at).slice(0, max); }
  async tenantExists(t: string): Promise<boolean> { return this.tenants.has(t); }
}
