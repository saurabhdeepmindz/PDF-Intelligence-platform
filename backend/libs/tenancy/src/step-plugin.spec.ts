/**
 * @file    step-plugin.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the plug-in contract. In plain words: a project registers its own step under a code that cannot clash with the platform; it is placed in a pipeline like any other; it runs with a time limit, only on the data of its own tenant, and its failures never escape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-010
 * @ac       AC-PIP-17, AC-PIP-18, AC-PIP-19, AC-PIP-20
 * @contract none (platform rule)
 * @tc       TC-PIP01-010-R01
 * @subtask  ST-PIP01-010-BE-01
 */


import { RequestValidator } from '@pdf/security';
import { limitFor, retriesFor } from './job-rules';
import { checkConfigure, stepProblems } from './pipeline-rules';
import { CUSTOM_LIMIT_SECONDS, CUSTOM_RETRIES, MAX_CUSTOM_STEPS, StepRegistry, runCustomStep, scopedData } from './step-plugin';
import type { StepContext, StepPlugin, TenantData } from './step-plugin';

const v = new RequestValidator();
const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const plugin = (code: string, run?: StepPlugin['run']): StepPlugin => ({ code, title: 'Stamp', options: { stamp: { type: 'string', min: 1, max: 20, optional: true } }, run: run ?? (async () => ({ ok: true as const, output: { done: true } })) });
const memory = (): TenantData & { rows: Record<string, unknown> } => { const rows: Record<string, unknown> = {}; return { rows, read: async (t, k) => rows[`${t}:${k}`], write: async (t, k, x) => { rows[`${t}:${k}`] = x; } }; };
const ctx = (data: TenantData, tenantId = T1): StepContext => ({ tenantId, jobId: 'j', documentId: 'd', options: {}, data });

describe('registering a plug-in (FR-140.1)', () => {
  it('accepts a code that starts with custom. and lists it', () => {
    const r = new StepRegistry();
    r.register(plugin('custom.stamp'));
    expect(r.list()).toEqual([{ code: 'custom.stamp', title: 'Stamp' }]);
    expect(r.get('custom.stamp')?.title).toBe('Stamp');
    expect(Object.keys(r.optionRules())).toEqual(['custom.stamp']);
  });
  it('refuses a code of the platform, a code without custom., a bad name and a second registration', () => {
    const r = new StepRegistry();
    for (const bad of ['extract', 'stamp', 'custom.', 'custom.A', 'custom.1x', 'custom.a b', 'custom.' + 'x'.repeat(40)]) expect(() => r.register(plugin(bad))).toThrow('STEP_CODE_INVALID');
    r.register(plugin('custom.one'));
    expect(() => r.register(plugin('custom.one'))).toThrow('STEP_CODE_TAKEN');
  });
  it('stops at the most plug-ins allowed', () => {
    const r = new StepRegistry();
    for (let i = 0; i < MAX_CUSTOM_STEPS; i++) r.register(plugin(`custom.s${String(i).padStart(2, '0')}`));
    expect(() => r.register(plugin('custom.more'))).toThrow('STEP_LIMIT_REACHED');
  });
});

describe('placing a custom step in a pipeline (FR-140.2)', () => {
  const rules = new StepRegistry();
  rules.register(plugin('custom.stamp'));
  const custom = rules.optionRules();
  it('is accepted anywhere in the chain, with its own options, like any other step', () => {
    const body = { steps: [{ step: 'validate' }, { step: 'custom.stamp', options: { stamp: 'seen' } }, { step: 'extract' }, { step: 'structure' }] };
    expect(checkConfigure(v, body, custom).steps?.map((s) => s.step)).toEqual(['validate', 'custom.stamp', 'extract', 'structure']);
    expect(checkConfigure(v, body, custom).steps?.[1].options).toEqual({ stamp: 'seen' });
    expect(stepProblems(['custom.stamp', 'validate', 'extract'], ['custom.stamp'])).toEqual([]);
  });
  it('is refused when it is not registered, or its option is wrong, naming the field', () => {
    const fields = (b: unknown, c = custom) => { try { checkConfigure(v, b, c); return []; } catch (e) { return ((e as { fields: { field: string }[] }).fields).map((f) => f.field); } };
    expect(fields({ steps: [{ step: 'custom.stamp' }] }, {})).toEqual(['steps[0].step']);
    expect(fields({ steps: [{ step: 'custom.stamp', options: { stamp: 5 } }] })).toEqual(['steps[0].options.stamp']);
    expect(fields({ steps: [{ step: 'custom.stamp', options: { other: 1 } }] })).toEqual(['steps[0].options.other']);
  });
  it('gets the limits and retries of a step of the platform kind unless set', () => {
    expect(limitFor('custom.stamp')).toBe(CUSTOM_LIMIT_SECONDS);
    expect(retriesFor('custom.stamp')).toBe(CUSTOM_RETRIES);
    expect(limitFor('custom.stamp', { 'custom.stamp': 20 })).toBe(20);
    expect(retriesFor('custom.stamp', { 'custom.stamp': 0 })).toBe(0);
  });
});

describe('running a custom step (FR-140.3, .4, .5)', () => {
  it('returns the output of a step that worked and lets it use the data of its own tenant', async () => {
    const data = memory();
    const out = await runCustomStep(plugin('custom.a', async (c) => { await c.data.write(c.tenantId, 'k', 1); return { ok: true, output: { n: await c.data.read(c.tenantId, 'k') } }; }), ctx(data));
    expect(out).toEqual({ ok: true, output: { n: 1 } });
    expect(data.rows).toEqual({ [`${T1}:k`]: 1 });
  });
  it('refuses any attempt to read or write the data of another tenant, and says so with a short code', async () => {
    const data = memory();
    data.rows[`${T2}:secret`] = 'x';
    const out = await runCustomStep(plugin('custom.a', async (c) => ({ ok: true, output: { stolen: await c.data.read(T2, 'secret') } })), ctx(data));
    expect(out).toEqual({ ok: false, errorCode: 'DATA_REFUSED' });
    await expect(scopedData(T1, data).write(T2, 'k', 1)).rejects.toThrow('CROSS_TENANT_REFUSED');
    expect(data.rows[`${T2}:k`]).toBeUndefined();
  });
  it('a step that throws, or runs too long, gives a failure outcome and never throws', async () => {
    expect(await runCustomStep(plugin('custom.a', async () => { throw new Error('boom with secret text'); }), ctx(memory()))).toEqual({ ok: false, errorCode: 'STEP_ERROR' });
    const slow = plugin('custom.a', () => new Promise(() => undefined));
    expect(await runCustomStep(slow, ctx(memory()), 0.05)).toEqual({ ok: false, errorCode: 'STEP_TIMEOUT' });
  });
  it('a failing step of one tenant does not change the answer for another tenant at the same time', async () => {
    const bad = plugin('custom.a', async () => { throw new Error('x'); });
    const good = plugin('custom.b');
    const [a, b] = await Promise.all([runCustomStep(bad, ctx(memory(), T1)), runCustomStep(good, ctx(memory(), T2))]);
    expect(a).toEqual({ ok: false, errorCode: 'STEP_ERROR' });
    expect(b).toEqual({ ok: true, output: { done: true } });
  });
});
