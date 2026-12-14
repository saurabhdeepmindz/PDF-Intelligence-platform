/**
 * @file    caching.rules.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the reuse rules. In plain words: these tests prove a result is reused for the same request only, never crosses a tenant, ends at the period of the tenant, is not reused after a prompt or model change and is marked as reused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-010-S03
 * @story    US-AIG01-010
 * @ac       AC-AIG-14, AC-AIG-15, AC-AIG-16
 * @contract none
 * @subtask  ST-AIG01-010-BE-01
 */


import { RequestValidator } from '@pdf/security';
import { PLATFORM_DEFAULTS } from '../tenant-settings-rules';
import { InMemoryAiCache } from '../testing/in-memory-ai-cache';
import { InMemorySettingsRepository } from '../testing/in-memory-settings-repository';
import { CachingRules } from './caching.rules';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const REQ = { tenantId: T1, task: 'extract', promptId: '00000000-0000-4000-a000-000000000001', promptVersion: 1, model: 'gpt-4o', input: 'invoice text secret-marker' };

function build() {
  const cache = new InMemoryAiCache();
  const settings = new InMemorySettingsRepository();
  let now = new Date('2026-12-14T10:00:00Z');
  const rules = new CachingRules(cache, settings, new RequestValidator(), () => now);
  const hours = (tenantId: string, n: number) => settings.save({ kind: 'tenant-tx' }, { tenantId, values: { ...PLATFORM_DEFAULTS, ai_cache_hours: n }, chosen: ['ai_cache_hours'], actorId: 'a' });
  const compute = (answer: unknown, cacheable = true) => { const calls = { n: 0 }; return { calls, run: async () => { calls.n += 1; return { result: answer, cacheable }; } }; };
  return { rules, cache, hours, compute, advance: (h: number) => { now = new Date(now.getTime() + h * 3_600_000); } };
}

describe('CachingRules', () => {
  it('computes the first time, reuses the second time and marks the reused result', async () => {
    const s = build();
    const c = s.compute({ label: 'invoice' });
    expect(await s.rules.checkFR173_4(REQ, c.run)).toEqual({ result: { label: 'invoice' }, cached: false });
    expect(await s.rules.checkFR173_4(REQ, c.run)).toMatchObject({ result: { label: 'invoice' }, cached: true, ageSeconds: 0 });
    expect(c.calls.n).toBe(1);
    expect([...s.cache.rows.values()][0].hits).toBe(1);
  });
  it('never reuses a result across tenants', async () => {
    const s = build();
    await s.rules.checkFR173_4(REQ, s.compute({ a: 1 }).run);
    const other = s.compute({ a: 2 });
    expect(await s.rules.checkFR173_4({ ...REQ, tenantId: T2 }, other.run)).toEqual({ result: { a: 2 }, cached: false });
    expect(other.calls.n).toBe(1);
    expect(s.cache.rows.size).toBe(2);
  });
  it('does not reuse a result after a change of prompt version, model, task or input', async () => {
    const s = build();
    await s.rules.checkFR173_4(REQ, s.compute({ a: 1 }).run);
    for (const change of [{ promptVersion: 2 }, { model: 'gpt-4o-mini' }, { task: 'classify' }, { input: 'other' }]) {
      const c = s.compute({ a: 2 });
      expect((await s.rules.checkFR173_4({ ...REQ, ...change }, c.run)).cached).toBe(false);
      expect(c.calls.n).toBe(1);
    }
  });
  it('ends reuse at the period of the tenant, removes the old entry and starts again', async () => {
    const s = build();
    await s.hours(T1, 2);
    await s.rules.checkFR173_4(REQ, s.compute({ a: 1 }).run);
    s.advance(1);
    expect((await s.rules.checkFR173_4(REQ, s.compute({ a: 9 }).run)).cached).toBe(true);
    s.advance(1);
    const again = s.compute({ a: 2 });
    expect(await s.rules.checkFR173_4(REQ, again.run)).toEqual({ result: { a: 2 }, cached: false });
    expect([...s.cache.rows.values()][0].result).toEqual({ a: 2 });
  });
  it('uses 24 hours when the tenant sets nothing, and each tenant its own period', async () => {
    const s = build();
    expect(await s.rules.checkFR173_3(T1)).toBe(24);
    await s.hours(T2, 5);
    expect([await s.rules.checkFR173_3(T1), await s.rules.checkFR173_3(T2)]).toEqual([24, 5]);
  });
  it('does nothing when the tenant switches reuse off, and keeps nothing', async () => {
    const s = build();
    await s.hours(T1, 0);
    const c = s.compute({ a: 1 });
    await s.rules.checkFR173_4(REQ, c.run);
    await s.rules.checkFR173_4(REQ, c.run);
    expect(c.calls.n).toBe(2);
    expect(s.cache.rows.size).toBe(0);
  });
  it('does not keep a result that is not cacheable, empty or too large', async () => {
    const s = build();
    await s.rules.checkFR173_4(REQ, s.compute({ a: 1 }, false).run);
    expect(await s.rules.store(REQ, null)).toBe(false);
    expect(await s.rules.store(REQ, 'x'.repeat(1_000_001))).toBe(false);
    expect(s.cache.rows.size).toBe(0);
    expect(await s.rules.store(REQ, { ok: true })).toBe(true);
  });
  it('treats an unreadable setting as reuse off, and refuses a malformed request', async () => {
    const s = build();
    const broken = new CachingRules(s.cache, { find: async () => { throw new Error('down'); } } as never, new RequestValidator());
    expect(await broken.checkFR173_3(T1)).toBe(0);
    expect(await broken.checkFR173_1(REQ)).toBeUndefined();
    await expect(s.rules.checkFR173_1({ ...REQ, tenantId: 'x' })).rejects.toThrow('VALIDATION_FAILED');
    await expect(s.rules.checkFR173_1({ ...REQ, input: '' })).rejects.toThrow('VALIDATION_FAILED');
  });
  it('purges expired results and the stored entry holds no input text', async () => {
    const s = build();
    await s.rules.checkFR173_4(REQ, s.compute({ a: 1 }).run);
    expect(JSON.stringify([...s.cache.rows.values()])).not.toContain('secret-marker');
    s.advance(25);
    expect(await s.rules.purgeExpired()).toBe(1);
    expect(s.cache.rows.size).toBe(0);
  });
});
