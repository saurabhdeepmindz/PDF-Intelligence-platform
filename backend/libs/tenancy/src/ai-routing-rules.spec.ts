/**
 * @file    ai-routing-rules.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the routing rules. In plain words: these tests prove a good routing body is read, and each wrong one is refused with the exact field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-006-S01
 * @story    US-AIG01-006
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @contract API-AIG-06, API-AIG-07
 * @subtask  ST-AIG01-006-BE-04
 */

import { RequestValidator } from '@pdf/security';
import { checkPlatformRouting, checkTenantRouting } from './ai-routing-rules';

const v = new RequestValidator();
const P1 = '00000000-0000-4000-9000-000000000001';
const P2 = '00000000-0000-4000-9000-000000000002';
const rule = (over: Record<string, unknown> = {}) => ({ task: 'extract', cost_tier: 'standard', chain: [{ provider_id: P1, model: 'gpt-4o' }, { provider_id: P2 }], ...over });
const names = (f: () => unknown): string[] => { try { f(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((x) => x.field); } };

describe('routing rules', () => {
  it('reads rules and a time limit', () => {
    expect(checkPlatformRouting(v, { rules: [rule()], timeout_seconds: 20 })).toEqual({ rules: [{ task: 'extract', costTier: 'standard', chain: [{ providerId: P1, model: 'gpt-4o' }, { providerId: P2, model: undefined }] }], timeoutSeconds: 20 });
    expect(checkPlatformRouting(v, { rules: [] }).rules).toEqual([]);
    expect(checkPlatformRouting(v, { timeout_seconds: 5 }).timeoutSeconds).toBe(5);
  });
  it('names the field of each wrong platform body', () => {
    const cases: [unknown, string[]][] = [
      [{}, ['(body)']], [{ timeout_seconds: 4 }, ['(body).timeout_seconds']], [{ rules: 'x' }, ['rules']],
      [{ rules: [rule({ task: 'dance' })] }, ['rules[0].task']], [{ rules: [rule({ cost_tier: 'free' })] }, ['rules[0].cost_tier']],
      [{ rules: [rule({ chain: [] })] }, ['rules[0].chain']], [{ rules: [rule({ chain: [{ provider_id: 'x' }] })] }, ['rules[0].chain[0].provider_id']],
      [{ rules: [rule({ chain: [{ provider_id: P1 }, { provider_id: P1 }] })] }, ['rules[0].chain']],
      [{ rules: [rule(), rule()] }, ['rules[1]']], [{ rules: [rule({ extra: 1 })] }, ['rules[0].extra']], [{ rules: [5] }, ['rules[0]']],
      [{ rules: [rule({ chain: [{ provider_id: P1, model: "x'; DROP" }] })] }, ['rules[0].chain[0].model']],
      [{ rules: [rule({ chain: Array.from({ length: 5 }, (_, i) => ({ provider_id: `00000000-0000-4000-9000-00000000010${i}` })) })] }, ['rules[0].chain']],
      [{ rules: [rule()], owner: 'me' }, ['(body).owner']],
    ];
    for (const [body, expected] of cases) expect(names(() => checkPlatformRouting(v, body))).toEqual(expected);
    expect(names(() => checkPlatformRouting(v, { rules: Array.from({ length: 21 }, () => rule()) }))).toEqual(['rules']);
  });
  it('reads a tenant list and refuses a bad one', () => {
    expect(checkTenantRouting(v, { forbidden_provider_ids: [P1] })).toEqual([P1]);
    expect(checkTenantRouting(v, { forbidden_provider_ids: [] })).toEqual([]);
    for (const bad of [{}, { forbidden_provider_ids: 'x' }, { forbidden_provider_ids: ['x'] }, { forbidden_provider_ids: [P1, P1] }, { forbidden_provider_ids: [P1], rules: [] }]) expect(names(() => checkTenantRouting(v, bad)).length).toBeGreaterThan(0);
    expect(names(() => checkTenantRouting(v, { forbidden_provider_ids: [P1], rules: [] }))).toEqual(['rules']);
  });
});
