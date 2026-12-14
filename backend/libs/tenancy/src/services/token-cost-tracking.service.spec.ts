/**
 * @file    token-cost-tracking.service.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the cost service. In plain words: these tests prove a call is priced from the price valid on its day, recorded once, passed to usage metering, totalled by call, document, tenant and feature, and read only by the platform administrator.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-009-S02
 * @story    US-AIG01-009
 * @ac       AC-AIG-12, AC-AIG-13, AC-SEC-PADM-12-01, AC-SEC-PADM-12-03
 * @contract API-AIG-11
 * @subtask  ST-AIG01-009-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryAiCost } from '../testing/in-memory-ai-cost';
import { InMemoryAiProviders } from '../testing/in-memory-ai-providers';
import { TokenCostTrackingService } from './token-cost-tracking.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TENANT_ADMIN = { userId: 'u', tenantId: T1, role: 'A4' };
const DOC = '00000000-0000-4000-8000-0000000000d1';
const NOW = new Date('2026-12-14T10:00:00Z');

async function build(meter: () => Promise<void> = async () => undefined) {
  const costs = new InMemoryAiCost();
  const providers = new InMemoryAiProviders();
  const p = await providers.create({ kind: 'provider-tx' }, { name: 'Cloud', kind: 'cloud', adapter: 'openai', keyRef: 'k', enabled: true, actorId: 'a' });
  const rows: Record<string, unknown>[] = [];
  const metered: unknown[] = [];
  const service = new TokenCostTrackingService(costs, providers, { addAiUsage: async (t, u) => { await meter(); metered.push([t, u]); } }, new RequestValidator(), { write: async (e) => { rows.push(e as unknown as Record<string, unknown>); } }, () => NOW);
  const call = (n: number, over: Record<string, unknown> = {}) => ({ tenantId: T1, requestId: `req-${n}-aaaa`, feature: 'extraction', task: 'extract', providerId: p.id, model: 'gpt-4o', inputTokens: 1000, outputTokens: 500, ...over });
  const price = (over: Record<string, unknown> = {}) => ({ providerId: p.id, model: 'gpt-4o', inputPriceMicro: 150_000, outputPriceMicro: 600_000, validFrom: '2026-12-01T00:00:00Z', ...over });
  return { service, costs, rows, metered, p, call, price };
}
const code = (x: Promise<unknown>) => x.then(() => 'OK', (e: Error) => e.message);

describe('TokenCostTrackingService', () => {
  it('prices a call from the price valid at the time of the call and passes the cost to usage metering', async () => {
    const s = await build();
    await s.service.addPrice(ADMIN, s.price());
    await s.service.addPrice(ADMIN, s.price({ inputPriceMicro: 300_000, outputPriceMicro: 1_200_000, validFrom: '2026-12-10T00:00:00Z' }));
    const old = await s.service.recordCall({ ...s.call(1), occurredAt: new Date('2026-12-05T00:00:00Z') });
    const now = await s.service.recordCall(s.call(2));
    expect([old.costMicro, now.costMicro, old.priced, now.created, now.metered]).toEqual([450, 900, true, true, true]);
    expect(s.metered[1]).toEqual([T1, { sourceRef: 'req-2-aaaa', tokens: 1500, costMicro: 900, currency: 'INR' }]);
  });
  it('records a call without a price as unpriced and a reused (cached) result as free', async () => {
    const s = await build();
    expect(await s.service.recordCall(s.call(1))).toMatchObject({ costMicro: 0, priced: false });
    await s.service.addPrice(ADMIN, s.price());
    expect(await s.service.recordCall(s.call(2, { cached: true }))).toMatchObject({ costMicro: 0, priced: true });
    const t = (await s.service.getAiCost(ADMIN, {})).totals;
    expect([t.calls, t.unpricedCalls, t.cachedCalls]).toEqual([2, 1, 1]);
  });
  it('records a request once and does not meter it twice', async () => {
    const s = await build();
    await s.service.addPrice(ADMIN, s.price());
    await s.service.recordCall(s.call(1));
    expect(await s.service.recordCall(s.call(1))).toMatchObject({ created: false, costMicro: 450, metered: false });
    expect(s.costs.calls).toHaveLength(1);
    expect(s.metered).toHaveLength(1);
  });
  it('keeps the record when usage metering fails', async () => {
    const s = await build(async () => { throw new Error('down'); });
    expect(await s.service.recordCall(s.call(1))).toMatchObject({ created: true, metered: false });
    expect(s.costs.calls).toHaveLength(1);
  });
  it('refuses a wrong call record before saving anything', async () => {
    const s = await build();
    expect(await code(s.service.recordCall(s.call(1, { inputTokens: -1 })))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.recordCall(s.call(1, { task: 'dance' })))).toBe('VALIDATION_FAILED');
    expect(s.costs.calls).toHaveLength(0);
  });
  it('totals by tenant, feature, document and call, and filters by tenant, feature and day', async () => {
    const s = await build();
    await s.service.addPrice(ADMIN, s.price());
    await s.service.recordCall(s.call(1, { documentId: DOC }));
    await s.service.recordCall(s.call(2, { tenantId: T2, feature: 'search', inputTokens: 8000 }));
    await s.service.recordCall({ ...s.call(3), occurredAt: new Date('2026-12-02T00:00:00Z') });
    expect((await s.service.getAiCost(ADMIN, {})).totals).toMatchObject({ calls: 3, inputTokens: 10000, outputTokens: 1500, costMicro: 450 + 1500 + 450 });
    expect((await s.service.getAiCost(ADMIN, { group_by: 'tenant' })).groups.map((g) => [g.key, g.calls])).toEqual([[T2, 1], [T1, 2]]);
    expect((await s.service.getAiCost(ADMIN, { group_by: 'feature' })).groups.map((g) => g.key)).toEqual(['search', 'extraction']);
    expect((await s.service.getAiCost(ADMIN, { group_by: 'document' })).groups.map((g) => g.key).sort()).toEqual([DOC, 'none']);
    expect((await s.service.getAiCost(ADMIN, { tenant_id: T1, from: '2026-12-10' })).totals.calls).toBe(1);
    expect((await s.service.getAiCost(ADMIN, { feature: 'search' })).totals.calls).toBe(1);
    expect((await s.service.getAiCost(ADMIN, { to: '2026-12-02' })).totals.calls).toBe(1);
    const page = await s.service.getAiCost(ADMIN, { group_by: 'call', limit: 2 });
    expect(page.calls).toHaveLength(2);
    expect((await s.service.getAiCost(ADMIN, { group_by: 'call', limit: 2, cursor: page.nextCursor })).calls).toHaveLength(1);
    expect((await s.service.getAiCost(ADMIN, { group_by: 'tenant', limit: 1 }))).toMatchObject({ truncated: true });
  });
  it('only the platform administrator reads the figures or adds a price; refusals are audited', async () => {
    const s = await build();
    expect(await code(s.service.getAiCost(TENANT_ADMIN, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.addPrice(TENANT_ADMIN, s.price()))).toBe('FORBIDDEN');
    expect(await code(s.service.getAiCost(ADMIN, { group_by: 'week' }))).toBe('VALIDATION_FAILED');
    expect(s.rows.filter((r) => r.action === 'ai_cost.refused')).toHaveLength(3);
    expect(s.rows.at(-1)).toMatchObject({ detail: { code: 'VALIDATION_FAILED', fields: ['group_by'] } });
  });
  it('adds prices that keep their history, for a provider that exists, once per start time', async () => {
    const s = await build();
    const made = await s.service.addPrice(ADMIN, s.price());
    expect(s.rows.at(-1)).toMatchObject({ action: 'ai_price.added', targetId: made.id, result: 'success' });
    expect(await code(s.service.addPrice(ADMIN, s.price()))).toBe('PRICE_EXISTS');
    expect(await code(s.service.addPrice(ADMIN, s.price({ providerId: '00000000-0000-4000-9000-0000000000ff' })))).toBe('PROVIDER_NOT_FOUND');
    expect(await code(s.service.addPrice(ADMIN, s.price({ validFrom: '2026-02-30T00:00:00Z' })))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.addPrice(ADMIN, s.price({ inputPriceMicro: -1 })))).toBe('VALIDATION_FAILED');
    expect(s.costs.prices).toHaveLength(1);
  });
});
