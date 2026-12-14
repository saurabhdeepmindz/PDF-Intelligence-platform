/**
 * @file    ai-cost-rules.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the cost rules. In plain words: these tests prove the cost is worked out in whole numbers, the query refuses wrong days and long ranges, and amounts are shown without losing a digit.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-009-S01
 * @story    US-AIG01-009
 * @ac       AC-AIG-12, AC-AIG-13, AC-SEC-PADM-12-01, AC-SEC-PADM-12-03
 * @contract API-AIG-11
 * @subtask  ST-AIG01-009-BE-04
 */


import { RequestValidator } from '@pdf/security';
import { checkCostQuery, costMicro, formatCost } from './ai-cost-rules';

const v = new RequestValidator();
const NOW = new Date('2026-12-14T10:00:00Z');
const fields = (f: () => unknown): string[] => { try { f(); return []; } catch (e) { return ((e as { fields: { field: string }[] }).fields).map((x) => x.field).sort(); } };

describe('cost rules', () => {
  it('works out a cost in whole micro-units, rounded half up, without floating point', () => {
    const price = { inputPriceMicro: 150_000, outputPriceMicro: 600_000 };
    expect(costMicro(1_000_000, 1_000_000, price)).toBe(750_000);
    expect(costMicro(1000, 500, price)).toBe(450);
    expect(costMicro(1, 0, { inputPriceMicro: 500_000, outputPriceMicro: 0 })).toBe(1);
    expect(costMicro(1, 0, { inputPriceMicro: 499_999, outputPriceMicro: 0 })).toBe(0);
    expect(costMicro(10_000_000, 10_000_000, { inputPriceMicro: 1e12, outputPriceMicro: 1e12 })).toBe(20_000_000_000_000);
  });
  it('shows an amount with six decimals', () => {
    expect([formatCost(0), formatCost(450), formatCost(1_500_000), formatCost(12_345_678_901)]).toEqual(['0.000000', '0.000450', '1.500000', '12345.678901']);
  });
  it('reads a query with defaults and turns days into a range that includes the last day', () => {
    expect(checkCostQuery(v, undefined, NOW)).toMatchObject({ groupBy: 'tenant', limit: 50 });
    const q = checkCostQuery(v, { group_by: 'call', from: '2026-12-01', to: '2026-12-02', feature: 'extraction', limit: 5 }, NOW);
    expect([q.groupBy, q.from?.toISOString(), q.toExclusive?.toISOString(), q.limit]).toEqual(['call', '2026-12-01T00:00:00.000Z', '2026-12-03T00:00:00.000Z', 5]);
  });
  it('refuses wrong fields, days that are not real, a range that is reversed or longer than a year, and a start in the future', () => {
    expect(fields(() => checkCostQuery(v, { group_by: 'week', limit: 0, sort: 'x', tenant_id: 'no' }, NOW))).toEqual(['group_by', 'limit', 'sort', 'tenant_id']);
    expect(fields(() => checkCostQuery(v, { from: '2026-02-30' }, NOW))).toEqual(['from']);
    expect(fields(() => checkCostQuery(v, { to: '2026-13-01' }, NOW))).toEqual(['to']);
    expect(fields(() => checkCostQuery(v, { from: '2026-12-10', to: '2026-12-01' }, NOW))).toEqual(['to']);
    expect(fields(() => checkCostQuery(v, { from: '2025-01-01', to: '2026-12-01' }, NOW))).toEqual(['to']);
    expect(fields(() => checkCostQuery(v, { from: '2026-12-20' }, NOW))).toEqual(['from']);
    expect(fields(() => checkCostQuery(v, { tenant_id: null }, NOW))).toEqual(['tenant_id']);
  });
});
