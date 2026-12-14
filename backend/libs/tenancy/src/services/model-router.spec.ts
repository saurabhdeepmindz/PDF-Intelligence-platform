/**
 * @file    model-router.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the model router. In plain words: these tests prove the order of providers, the fall-back on failure or delay, that a forbidden or cloud provider is never called for a tenant that may not use it, and that the answering provider is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-006-S03
 * @story    US-AIG01-006
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @contract API-AIG-06, API-AIG-07
 * @subtask  ST-AIG01-006-BE-05
 */

import { InMemoryAiProviders } from '../testing/in-memory-ai-providers';
import { InMemoryRouting } from '../testing/in-memory-routing';
import { InMemorySettingsRepository } from '../testing/in-memory-settings-repository';
import { PLATFORM_DEFAULTS } from '../tenant-settings-rules';
import { ModelRouter } from './model-router';
import { OnPremisePrivateModelsRules } from './on-premise-private-models.rules';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const REQ = { requestId: 'r1', task: 'extract' as const, costTier: 'standard' as const };

async function build() {
  const routing = new InMemoryRouting();
  const providers = new InMemoryAiProviders();
  const settings = new InMemorySettingsRepository();
  const tx = { kind: 'provider-tx' as const };
  const a = await providers.create(tx, { name: 'A', kind: 'cloud', adapter: 'openai', keyRef: 'k', enabled: true, actorId: 'x' });
  const b = await providers.create(tx, { name: 'B', kind: 'cloud', adapter: 'anthropic', keyRef: 'k', enabled: true, actorId: 'x' });
  const l = await providers.create(tx, { name: 'L', kind: 'local', adapter: 'openai_compatible', baseUrl: 'http://m.corp.example/v1', enabled: true, actorId: 'x' });
  await routing.save({ kind: 'routing-tx' }, { scopeKey: 'platform', rules: [{ task: 'extract', costTier: 'standard', chain: [{ providerId: a.id, model: 'm-a' }, { providerId: b.id, model: 'm-b' }, { providerId: l.id, model: 'm-l' }] }], timeoutSeconds: 5, actorId: 'x' });
  const rows: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { rows.push(e as Record<string, unknown>); } };
  const router = new ModelRouter(routing, providers, new OnPremisePrivateModelsRules(settings, audit), audit);
  return { router, routing, providers, settings, rows, a, b, l };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('ModelRouter', () => {
  it('the first provider answers and is recorded as the one that answered', async () => {
    const s = await build();
    const called: string[] = [];
    const r = await s.router.run(T1, REQ, async (step) => { called.push(step.providerId); return 'text'; });
    expect(r.answered).toEqual({ providerId: s.a.id, model: 'm-a' });
    expect(called).toEqual([s.a.id]);
    expect(s.rows.at(-1)).toMatchObject({ action: 'ai.answered', result: 'success', targetId: s.a.id, detail: { request_id: 'r1', model: 'm-a', attempt: 1, fell_back: false } });
  });
  it('a failure moves to the next provider; the record shows the fall-back', async () => {
    const s = await build();
    const r = await s.router.run(T1, REQ, async (step) => { if (step.providerId === s.a.id) throw new Error('boom'); return 'text'; });
    expect(r.answered.providerId).toBe(s.b.id);
    expect(r.attempts.map((x) => x.outcome)).toEqual(['failed', 'answered']);
    expect(s.rows.at(-1)).toMatchObject({ detail: { attempt: 2, fell_back: true } });
  });
  it('a provider that is too slow is left behind within the time limit', async () => {
    const s = await build();
    const r = await s.router.run(T1, REQ, async (step) => (step.providerId === s.a.id ? new Promise<string>(() => undefined) : 'text'), 20);
    expect(r.attempts.map((x) => x.outcome)).toEqual(['too_slow', 'answered']);
  });
  it('when all fail the request fails and the failure is recorded', async () => {
    const s = await build();
    expect(await code(s.router.run(T1, REQ, async () => { throw new Error('x'); }))).toBe('ALL_PROVIDERS_FAILED');
    expect(s.rows.at(-1)).toMatchObject({ action: 'ai.answered', result: 'refused', detail: { attempts: 3 } });
  });
  it('a provider the tenant forbids is never called, and other tenants are not affected', async () => {
    const s = await build();
    await s.routing.save({ kind: 'routing-tx' }, { scopeKey: T1, tenantId: T1, forbiddenProviderIds: [s.a.id], actorId: 'x' });
    const called: string[] = [];
    await s.router.run(T1, REQ, async (step) => { called.push(step.providerId); return 'ok'; });
    expect(called).toEqual([s.b.id]);
    called.length = 0;
    await s.router.run(T2, REQ, async (step) => { called.push(step.providerId); return 'ok'; });
    expect(called).toEqual([s.a.id]);
  });
  it('a private-only tenant reaches only the local model; no cloud provider is called', async () => {
    const s = await build();
    await s.settings.save({ kind: 'tenant-tx' }, { tenantId: T1, values: { ...PLATFORM_DEFAULTS, ai_private_models_only: true }, chosen: ['ai_private_models_only'], actorId: 'x' });
    const called: string[] = [];
    const r = await s.router.run(T1, REQ, async (step) => { called.push(step.providerId); return 'ok'; });
    expect(called).toEqual([s.l.id]);
    expect(r.answered.model).toBe('m-l');
    expect(s.rows.filter((x) => x.action === 'ai.outside_call_refused')).toHaveLength(2);
  });
  it('no rule, or no usable provider, is named', async () => {
    const s = await build();
    expect(await code(s.router.resolve(T1, { task: 'answer', costTier: 'economy' }))).toBe('ROUTE_NOT_FOUND');
    await s.providers.update({ kind: 'provider-tx' }, s.a.id, { enabled: false, actorId: 'x' });
    await s.providers.update({ kind: 'provider-tx' }, s.b.id, { enabled: false, actorId: 'x' });
    await s.providers.update({ kind: 'provider-tx' }, s.l.id, { enabled: false, actorId: 'x' });
    expect(await code(s.router.resolve(T1, REQ))).toBe('NO_PROVIDER_AVAILABLE');
  });
  it('the time limit comes from the platform rules', async () => {
    const s = await build();
    expect((await s.router.resolve(T1, REQ)).timeoutSeconds).toBe(5);
  });
});
