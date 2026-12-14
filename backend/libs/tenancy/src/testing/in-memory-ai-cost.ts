/**
 * @file    in-memory-ai-cost.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * A stand-in of the price and call records for tests and test mode. In plain words: the same behaviour as the database repository, held in memory.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-009
 * @ac       AC-AIG-12, AC-AIG-13, AC-SEC-PADM-12-01, AC-SEC-PADM-12-02, AC-SEC-PADM-12-03, AC-SEC-PADM-12-04
 * @contract API-AIG-11
 * @subtask  ST-AIG01-009-BE-03
 */


import type { CallPage, CallRecord, CallToSave, CostFilter, CostGroup, CostTotals, PriceRecord, PriceToAdd, TokenCostTrackingRepository } from '../repositories/token-cost-tracking';

export class InMemoryAiCost implements TokenCostTrackingRepository {
  prices: PriceRecord[] = [];
  calls: CallRecord[] = [];
  private n = 0;
  async findPrice(providerId: string, model: string, at: Date): Promise<PriceRecord | undefined> {
    return this.prices.filter((p) => p.providerId === providerId && p.model === model && p.validFrom <= at).sort((a, b) => b.validFrom.getTime() - a.validFrom.getTime())[0];
  }
  async addPrice(i: PriceToAdd): Promise<PriceRecord> {
    if (this.prices.some((p) => p.providerId === i.providerId && p.model === i.model && p.validFrom.getTime() === i.validFrom.getTime())) throw new Error('PRICE_EXISTS');
    this.n += 1;
    const made: PriceRecord = { id: `00000000-0000-4000-b000-${String(this.n).padStart(12, '0')}`, providerId: i.providerId, model: i.model, inputPriceMicro: i.inputPriceMicro, outputPriceMicro: i.outputPriceMicro, currency: 'INR', validFrom: i.validFrom };
    this.prices.push(made);
    return made;
  }
  async saveCall(i: CallToSave): Promise<{ record: CallRecord; created: boolean }> {
    const old = this.calls.find((c) => c.tenantId === i.tenantId && c.requestId === i.requestId);
    if (old) return { record: old, created: false };
    this.n += 1;
    const made: CallRecord = { ...i, id: `00000000-0000-4000-c000-${String(this.n).padStart(12, '0')}`, currency: 'INR' };
    this.calls.push(made);
    return { record: made, created: true };
  }
  private pick(f: CostFilter): CallRecord[] {
    return this.calls.filter((c) => (!f.tenantId || c.tenantId === f.tenantId) && (!f.feature || c.feature === f.feature) && (!f.documentId || c.documentId === f.documentId)
      && (!f.from || c.occurredAt >= f.from) && (!f.toExclusive || c.occurredAt < f.toExclusive));
  }
  private sum(rows: CallRecord[]): CostTotals {
    return { calls: rows.length, inputTokens: rows.reduce((a, c) => a + c.inputTokens, 0), outputTokens: rows.reduce((a, c) => a + c.outputTokens, 0), costMicro: rows.reduce((a, c) => a + c.costMicro, 0), cachedCalls: rows.filter((c) => c.cached).length, unpricedCalls: rows.filter((c) => !c.priced).length };
  }
  async totals(f: CostFilter): Promise<CostTotals> { return this.sum(this.pick(f)); }
  async groups(f: CostFilter, by: 'tenant' | 'feature' | 'document', limit: number): Promise<CostGroup[]> {
    const map = new Map<string, CallRecord[]>();
    for (const c of this.pick(f)) { const k = by === 'tenant' ? c.tenantId : by === 'feature' ? c.feature : c.documentId ?? 'none'; map.set(k, [...(map.get(k) ?? []), c]); }
    return [...map].map(([key, rows]) => ({ key, ...this.sum(rows) })).sort((a, b) => b.costMicro - a.costMicro || a.key.localeCompare(b.key)).slice(0, limit);
  }
  async listCalls(f: CostFilter, page: { limit: number; cursor?: string }): Promise<CallPage> {
    const all = this.pick(f).sort((a, b) => a.id.localeCompare(b.id));
    const after = page.cursor ? Buffer.from(page.cursor, 'base64url').toString('utf8') : undefined;
    const rest = after ? all.filter((c) => c.id > after) : all;
    const items = rest.slice(0, page.limit);
    return { items, nextCursor: rest.length > page.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
}
