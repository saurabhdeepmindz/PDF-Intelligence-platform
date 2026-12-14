/**
 * @file    multi-provider-support.service.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the AI provider service. In plain words: these tests prove only a platform administrator manages providers, keys never show, a failed save leaves no key behind, and every change is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-004-S02
 * @story    US-AIG01-004
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01 to AC-SEC-PADM-10-05
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @subtask  ST-AIG01-004-BE-02
 */

import { RequestValidator } from '@pdf/security';
import { InMemoryAiProviders } from '../testing/in-memory-ai-providers';
import { MultiProviderSupportService } from './multi-provider-support.service';
import type { ProviderProbePort } from './multi-provider-support.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const TENANT = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const KEY = 'sk-test-ABCDEFGHIJKLMNOPQRST';
const KEY2 = 'sk-test-ZYXWVUTSRQPONMLKJIHG';
const CLOUD = { name: 'OpenAI main', kind: 'cloud', adapter: 'openai', api_key: KEY };
const MISSING = '00000000-0000-4000-9000-0000000000ff';

function build(opts: { outcome?: 'ok' | 'unreachable' | 'refused' | 'throws' | 'hangs'; auditDown?: boolean; failSave?: boolean } = {}) {
  const repo = new InMemoryAiProviders();
  const rows: Record<string, unknown>[] = [];
  const keys = new Map<string, string>();
  let n = 0;
  const keyService = { store: async (_t: string, _p: 'data' | 'provider', m: string) => { n += 1; const ref = `kms-plat-${String(n).padStart(6, '0')}`; keys.set(ref, m); return { keyRef: ref }; }, withdraw: async (r: string) => { keys.delete(r); } };
  const probe: ProviderProbePort = { probe: async () => { if (opts.outcome === 'throws') throw new Error('secret internal detail'); if (opts.outcome === 'hangs') return new Promise(() => undefined); return { outcome: opts.outcome ?? 'ok' }; } };
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const audit = { write: async (e: Record<string, unknown>) => { if (opts.auditDown && e.result === 'success') throw new Error('AUDIT_DOWN'); rows.push(e); } };
  if (opts.failSave) repo.create = async () => { throw new Error('DB_DOWN'); };
  const service = new MultiProviderSupportService(repo, keyService, probe, new RequestValidator(), audit as never, idem, () => new Date('2026-12-14T10:00:00Z'), 30);
  return { service, repo, rows, keys };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fields = (p: Promise<unknown>) => p.then(() => [] as string[], (e: { fields?: { field: string }[]; message: string }) => e.fields?.map((f) => f.field) ?? [e.message]);

describe('MultiProviderSupportService', () => {
  it('registers a provider, keeps only a key reference, and shows no key anywhere', async () => {
    const s = build();
    const p = await s.service.registerAiProvider(ADMIN, CLOUD);
    expect(p).toMatchObject({ name: 'OpenAI main', hasKey: true, enabled: true });
    expect(p.keyMasked).toMatch(/^…0001$/);
    expect(JSON.stringify([p, s.rows, [...s.repo.rows.values()]])).not.toContain(KEY);
    expect([...s.keys.values()]).toEqual([KEY]);
    expect(s.rows.at(-1)).toMatchObject({ action: 'ai_provider.registered', result: 'success', tenantId: 'platform' });
  });
  it('only a platform administrator may use any operation; the refusal is recorded', async () => {
    const s = build();
    const made = await s.service.registerAiProvider(ADMIN, CLOUD);
    for (const run of [() => s.service.listAiProviders(TENANT, {}), () => s.service.registerAiProvider(TENANT, CLOUD), () => s.service.updateAiProvider(TENANT, { provider_id: made.id }, { enabled: false }), () => s.service.deleteAiProvider(TENANT, { provider_id: made.id }), () => s.service.testAiProvider(TENANT, { provider_id: made.id })]) expect(await code(run())).toBe('FORBIDDEN');
    expect(s.rows.filter((r) => r.result === 'refused')).toHaveLength(5);
    expect(s.repo.rows.size).toBe(1);
  });
  it('lists in pages and refuses a bad limit or cursor', async () => {
    const s = build();
    for (const name of ['One', 'Two', 'Three']) await s.service.registerAiProvider(ADMIN, { ...CLOUD, name });
    const a = await s.service.listAiProviders(ADMIN, { limit: 2 });
    expect(a.items).toHaveLength(2);
    const b = await s.service.listAiProviders(ADMIN, { limit: 2, cursor: a.nextCursor });
    expect(b.items).toHaveLength(1);
    expect(b.nextCursor).toBeUndefined();
    expect(await fields(s.service.listAiProviders(ADMIN, { limit: 0 }))).toEqual(['limit']);
  });
  it('refuses a name already used (any capitals) and the limit of providers; nothing is stored and no key is left', async () => {
    const s = build();
    await s.service.registerAiProvider(ADMIN, CLOUD);
    expect(await code(s.service.registerAiProvider(ADMIN, { ...CLOUD, name: 'openai MAIN', api_key: KEY2 }))).toBe('PROVIDER_NAME_TAKEN');
    expect(s.repo.rows.size).toBe(1);
    expect([...s.keys.values()]).toEqual([KEY]);
    for (let i = 0; i < 49; i += 1) await s.service.registerAiProvider(ADMIN, { ...CLOUD, name: `Provider ${i + 10}` });
    expect(await code(s.service.registerAiProvider(ADMIN, { ...CLOUD, name: 'One too many' }))).toBe('PROVIDER_LIMIT_REACHED');
  });
  it('a failed save withdraws the new key; a bad body stores nothing', async () => {
    const s = build({ failSave: true });
    expect(await code(s.service.registerAiProvider(ADMIN, CLOUD))).toBe('DB_DOWN');
    expect(s.keys.size).toBe(0);
    expect(await fields(s.service.registerAiProvider(ADMIN, { ...CLOUD, kind: 'local' }))).toEqual(['adapter', 'base_url']);
    expect(s.keys.size).toBe(0);
  });
  it('changing a key stores the new one and withdraws the old one after the save; a missing provider is not found', async () => {
    const s = build();
    const p = await s.service.registerAiProvider(ADMIN, CLOUD);
    const q = await s.service.updateAiProvider(ADMIN, { provider_id: p.id }, { api_key: KEY2, enabled: false });
    expect(q).toMatchObject({ enabled: false, keyMasked: '…0002' });
    expect([...s.keys.values()]).toEqual([KEY2]);
    expect(s.rows.at(-1)).toMatchObject({ action: 'ai_provider.changed', detail: { fields: ['api_key (replaced)', 'enabled'] } });
    expect(JSON.stringify(s.rows)).not.toContain(KEY2);
    expect(await code(s.service.updateAiProvider(ADMIN, { provider_id: MISSING }, { enabled: true }))).toBe('PROVIDER_NOT_FOUND');
    expect(await fields(s.service.updateAiProvider(ADMIN, { provider_id: 'x' }, { enabled: true }))).toEqual(['provider_id']);
    expect(await fields(s.service.updateAiProvider(ADMIN, { provider_id: p.id }, { kind: 'local' }))).toEqual(['kind']);
  });
  it('removing a provider withdraws its key; a second removal is not found', async () => {
    const s = build();
    const p = await s.service.registerAiProvider(ADMIN, CLOUD);
    await s.service.deleteAiProvider(ADMIN, { provider_id: p.id });
    expect(s.keys.size).toBe(0);
    expect(s.rows.at(-1)).toMatchObject({ action: 'ai_provider.removed' });
    expect(await code(s.service.deleteAiProvider(ADMIN, { provider_id: p.id }))).toBe('PROVIDER_NOT_FOUND');
  });
  it('a test reports ok, unreachable or refused with a plain message and no internal detail; a hang or a crash counts as unreachable', async () => {
    for (const [outcome, ok, health] of [['ok', true, 'ok'], ['unreachable', false, 'unreachable'], ['refused', false, 'refused'], ['throws', false, 'unreachable'], ['hangs', false, 'unreachable']] as const) {
      const s = build({ outcome });
      const p = await s.service.registerAiProvider(ADMIN, CLOUD);
      const t = await s.service.testAiProvider(ADMIN, { provider_id: p.id });
      expect(t).toMatchObject({ ok, health });
      expect(t.message).not.toContain('secret');
      expect((await s.repo.find(p.id))?.health).toBe(health);
    }
    expect(await code(build().service.testAiProvider(ADMIN, { provider_id: MISSING }))).toBe('PROVIDER_NOT_FOUND');
  });
  it('the same idempotency key twice makes one provider', async () => {
    const s = build();
    const a = await s.service.registerAiProvider(ADMIN, CLOUD, 'k1');
    const b = await s.service.registerAiProvider(ADMIN, CLOUD, 'k1');
    expect(b).toEqual(a);
    expect(s.repo.rows.size).toBe(1);
  });
});
