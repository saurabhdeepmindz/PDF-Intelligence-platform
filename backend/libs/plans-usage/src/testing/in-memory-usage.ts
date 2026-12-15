/**
 * @file    in-memory-usage.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Test stand-in of the usage records. In plain words: the same questions answered from a list in memory, with the same refusal of a source counted twice.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-004
 * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-PADM-16-04, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
 * @contract API-USG-06
 * @subtask  ST-USG01-004-BE-03
 */


import { PEAK_METRICS } from '../metering-rules';
import type { Metric, SourceType, Totals } from '../metering-rules';
import type { UsageEntry, UsageMeteringRepository } from '../repositories/usage-metering';

export class InMemoryUsage implements UsageMeteringRepository {
  records: UsageEntry[] = [];
  tenants = new Set<string>();
  async add(e: UsageEntry): Promise<boolean> {
    if (this.records.some((r) => r.tenantId === e.tenantId && r.metric === e.metric && r.sourceType === e.sourceType && r.sourceId === e.sourceId)) return false;
    this.records.push(e);
    return true;
  }
  async totals(o: { tenantId?: string; from: Date; to: Date }): Promise<Totals> {
    const per = new Map<string, number>();
    for (const r of this.records) {
      if ((o.tenantId && r.tenantId !== o.tenantId) || r.occurredAt < o.from || r.occurredAt >= o.to) continue;
      const k = `${r.tenantId}|${r.metric}`;
      per.set(k, PEAK_METRICS.includes(r.metric) ? Math.max(per.get(k) ?? 0, r.quantity) : (per.get(k) ?? 0) + r.quantity);
    }
    const out: Totals = {};
    for (const [k, n] of per) { const m = k.split('|')[1] as Metric; out[m] = (out[m] ?? 0) + n; }
    return out;
  }
  async breakdown(o: { tenantId: string; from: Date; to: Date }): Promise<Partial<Record<Metric, Partial<Record<SourceType, number>>>>> {
    const out: Partial<Record<Metric, Partial<Record<SourceType, number>>>> = {};
    for (const r of this.records) {
      if (r.tenantId !== o.tenantId || r.occurredAt < o.from || r.occurredAt >= o.to || PEAK_METRICS.includes(r.metric)) continue;
      out[r.metric] = { ...(out[r.metric] ?? {}), [r.sourceType]: (out[r.metric]?.[r.sourceType] ?? 0) + r.quantity };
    }
    return out;
  }
  async tenantsWithRecords(o: { from: Date; to: Date }): Promise<string[]> {
    return [...new Set(this.records.filter((r) => r.occurredAt >= o.from && r.occurredAt < o.to).map((r) => r.tenantId))].sort();
  }
  async tenantExists(tenantId: string): Promise<boolean> { return this.tenants.has(tenantId); }
  async countRecords(o: { tenantId: string; from: Date; to: Date }): Promise<number> { return this.records.filter((r) => r.tenantId === o.tenantId && r.occurredAt >= o.from && r.occurredAt < o.to).length; }
}
