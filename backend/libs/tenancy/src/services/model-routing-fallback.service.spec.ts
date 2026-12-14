/**
 * @file    model-routing-fallback.service.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the routing service. In plain words: these tests prove who may read and change what, that every provider named must exist, that a tenant sees what it may use, and that every change is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-006-S02
 * @story    US-AIG01-006
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @contract API-AIG-06, API-AIG-07
 * @subtask  ST-AIG01-006-BE-02
 */

import { RequestValidator } from '@pdf/security';
import { InMemoryAiProviders } from '../testing/in-memory-ai-providers';
import { InMemoryRouting } from '../testing/in-memory-routing';
import { ModelRoutingFallbackService } from './model-routing-fallback.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: '00000000-0000-4000-8000-000000000002', role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const MISSING = '00000000-0000-4000-9000-0000000000ff';

async function build(opts: { privateOnly?: string[]; status?: string } = {}) {
  const routing = new InMemoryRouting();
  const providers = new InMemoryAiProviders();
  const tx = { kind: 'provider-tx' as const };
  const cloud = await providers.create(tx, { name: 'Cloud', kind: 'cloud', adapter: 'openai', keyRef: 'k', enabled: true, actorId: 'a' });
  const local = await providers.create(tx, { name: 'Local', kind: 'local', adapter: 'openai_compatible', baseUrl: 'http://m.corp.example/v1', enabled: true, actorId: 'a' });
  const rows: Record<string, unknown>[] = [];
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const service = new ModelRoutingFallbackService(routing, providers, { privateOnly: async (t) => (opts.privateOnly ?? []).includes(t), statusOf: async () => opts.status ?? 'active' }, new RequestValidator(), { write: async (e) => { rows.push(e as unknown as Record<string, unknown>); } }, idem);
  const body = { rules: [{ task: 'extract', cost_tier: 'standard', chain: [{ provider_id: cloud.id, model: 'gpt-4o' }, { provider_id: local.id }] }, { task: 'answer', cost_tier: 'economy', chain: [{ provider_id: cloud.id }] }], timeout_seconds: 20 };
  return { service, routing, rows, cloud, local, body };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fields = (p: Promise<unknown>) => p.then(() => [] as string[], (e: { fields?: { field: string }[]; message: string }) => e.fields?.map((f) => f.field) ?? [e.message]);

describe('ModelRoutingFallbackService', () => {
  it('starts empty with the default time limit', async () => {
    const s = await build();
    expect(await s.service.getAiRouting(ADMIN)).toMatchObject({ scope: 'platform', rules: [], timeoutSeconds: 30 });
  });
  it('the platform administrator replaces the rules and the time limit, and reads them back; the change is audited', async () => {
    const s = await build();
    const v = await s.service.setAiRouting(ADMIN, s.body);
    expect(v).toMatchObject({ scope: 'platform', timeoutSeconds: 20 });
    expect(v.rules).toHaveLength(2);
    expect((await s.service.setAiRouting(ADMIN, { rules: [] })).rules).toEqual([]);
    expect((await s.service.getAiRouting(ADMIN)).timeoutSeconds).toBe(20);
    expect(s.rows.filter((r) => r.action === 'ai_routing.changed')).toHaveLength(2);
  });
  it('every provider named must exist; nothing is saved otherwise', async () => {
    const s = await build();
    expect(await fields(s.service.setAiRouting(ADMIN, { rules: [{ task: 'extract', cost_tier: 'standard', chain: [{ provider_id: s.cloud.id }, { provider_id: MISSING }] }] }))).toEqual(['rules[0].chain[1].provider_id']);
    expect(s.routing.rows.size).toBe(0);
    expect(s.rows.at(-1)).toMatchObject({ action: 'ai_routing.refused', result: 'refused' });
  });
  it('a tenant administrator sees the rules marked with what it may use, and forbids providers for its own tenant only', async () => {
    const s = await build();
    await s.service.setAiRouting(ADMIN, s.body);
    const set = await s.service.setAiRouting(T1, { forbidden_provider_ids: [s.cloud.id] });
    expect(set).toMatchObject({ scope: 'tenant', forbiddenProviderIds: [s.cloud.id], privateModelsOnly: false });
    expect(set.rules[0].chain.map((c) => c.usable)).toEqual([false, true]);
    expect(set.uncovered).toEqual([{ task: 'answer', costTier: 'economy' }]);
    expect((await s.service.getAiRouting(T2)).forbiddenProviderIds).toEqual([]);
    expect((await s.service.getAiRouting(T2)).rules[0].chain.map((c) => c.usable)).toEqual([true, true]);
  });
  it('a private-only tenant sees every cloud provider as not usable', async () => {
    const s = await build({ privateOnly: [T1.tenantId] });
    await s.service.setAiRouting(ADMIN, s.body);
    const v = await s.service.getAiRouting(T1);
    expect(v.privateModelsOnly).toBe(true);
    expect(v.rules[0].chain.map((c) => c.usable)).toEqual([false, true]);
  });
  it('each caller type may send only its own fields', async () => {
    const s = await build();
    expect(await fields(s.service.setAiRouting(T1, s.body))).toEqual(['rules', 'timeout_seconds', 'forbidden_provider_ids']);
    expect(await fields(s.service.setAiRouting(ADMIN, { forbidden_provider_ids: [] }))).toEqual(['(body).forbidden_provider_ids']);
    expect(await code(s.service.getAiRouting(OTHER))).toBe('FORBIDDEN');
    expect(await code(s.service.setAiRouting(OTHER, {}))).toBe('FORBIDDEN');
  });
  it('a stopped tenant cannot change its list; the same key twice changes once', async () => {
    expect(await code((await build({ status: 'deleting' })).service.setAiRouting(T1, { forbidden_provider_ids: [] }))).toBe('TRANSITION_REFUSED');
    const s = await build();
    await s.service.setAiRouting(ADMIN, s.body, 'k1');
    await s.service.setAiRouting(ADMIN, { rules: [] }, 'k1');
    expect((await s.service.getAiRouting(ADMIN)).rules).toHaveLength(2);
  });
});
