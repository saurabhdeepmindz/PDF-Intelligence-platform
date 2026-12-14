/**
 * @file    evaluation-quality-benchmarks.service.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the golden set service. In plain words: these tests prove golden sets stay with their owner, a run is queued once at a time, a private-only tenant cannot run a cloud provider, and finished runs are scored and compared with the earlier one.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-011-S02
 * @story    US-AIG01-011
 * @ac       AC-AIG-17, AC-AIG-18, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-04
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @subtask  ST-AIG01-011-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryAiProviders } from '../testing/in-memory-ai-providers';
import { InMemoryGolden } from '../testing/in-memory-golden';
import { InMemoryPrompts } from '../testing/in-memory-prompts';
import { EvaluationQualityBenchmarksService } from './evaluation-quality-benchmarks.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: '00000000-0000-4000-8000-000000000002', role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const GOOD = { number: '42', total: 100 };
const body = (name = 'Invoices') => ({ name, document_type: 'invoice', items: [{ name: 'doc-1', text: 'Invoice 42 total 100 rupees.', expected: GOOD }, { name: 'doc-2', text: 'Invoice 43 total 200 rupees.', expected: { number: '43', total: 200 } }] });

async function build(opts: { privateOnly?: string[]; status?: string } = {}) {
  const golden = new InMemoryGolden();
  const providers = new InMemoryAiProviders();
  const prompts = new InMemoryPrompts();
  const tx = { kind: 'provider-tx' as const };
  const cloud = await providers.create(tx, { name: 'Cloud', kind: 'cloud', adapter: 'openai', keyRef: 'k', enabled: true, actorId: 'a' });
  const off = await providers.create(tx, { name: 'Off', kind: 'local', adapter: 'openai_compatible', baseUrl: 'http://m.corp.example/v1', enabled: false, actorId: 'a' });
  const local = await providers.create(tx, { name: 'Local', kind: 'local', adapter: 'openai_compatible', baseUrl: 'http://n.corp.example/v1', enabled: true, actorId: 'a' });
  const ptx = { kind: 'prompt-tx' as const };
  const platformPrompt = await prompts.create(ptx, { scopeKey: 'platform', task: 'extract', text: 'Extract the fields of the document.', actorId: 'a' });
  await prompts.activate(ptx, platformPrompt.id, 'a');
  const draftPrompt = await prompts.create(ptx, { scopeKey: 'platform', task: 'classify', text: 'Classify the document type.', actorId: 'a' });
  const ownPrompt = await prompts.create(ptx, { scopeKey: T1.tenantId, tenantId: T1.tenantId, task: 'extract', text: 'Extract fields, tenant version.', actorId: 'a' });
  const rows: Record<string, unknown>[] = [];
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  let tick = 0;
  const service = new EvaluationQualityBenchmarksService(golden, prompts, providers, { privateOnly: async (t) => (opts.privateOnly ?? []).includes(t), statusOf: async () => opts.status ?? 'active' }, new RequestValidator(), { write: async (e) => { rows.push(e as unknown as Record<string, unknown>); } }, idem, () => new Date(Date.UTC(2026, 11, 14, 10, 0, (tick += 1))));
  return { service, golden, rows, cloud, off, local, platformPrompt, draftPrompt, ownPrompt };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fields = (p: Promise<unknown>) => p.then(() => [] as string[], (e: { fields?: { field: string }[]; message: string }) => e.fields?.map((f) => f.field) ?? [e.message]);

describe('EvaluationQualityBenchmarksService', () => {
  it('creates a golden set for the caller scope and lists only that scope, without the test text', async () => {
    const s = await build();
    const a = await s.service.createGoldenSet(ADMIN, body());
    const t = await s.service.createGoldenSet(T1, body());
    expect([a.scope, a.itemCount, a.itemNames, t.scope]).toEqual(['platform', 2, ['doc-1', 'doc-2'], 'tenant']);
    expect((await s.service.listGoldenSets(ADMIN, {})).items.map((x) => x.id)).toEqual([a.id]);
    expect((await s.service.listGoldenSets(T1, {})).items.map((x) => x.id)).toEqual([t.id]);
    expect((await s.service.listGoldenSets(T2, {})).items).toEqual([]);
    expect(JSON.stringify(await s.service.listGoldenSets(T1, {}))).not.toContain('Invoice 42');
    expect(s.rows.filter((r) => r.action === 'golden_set.created')).toHaveLength(2);
  });
  it('refuses a repeated name in the same scope only, and a wrong body, saving nothing', async () => {
    const s = await build();
    await s.service.createGoldenSet(T1, body());
    expect(await code(s.service.createGoldenSet(T1, body('invoices')))).toBe('GOLDEN_NAME_TAKEN');
    expect(await code(s.service.createGoldenSet(T2, body()))).toBe('OK');
    expect(await fields(s.service.createGoldenSet(T1, { ...body('Other'), items: [] }))).toEqual(['items']);
    expect(s.golden.sets.size).toBe(2);
    expect(s.rows.at(-1)).toMatchObject({ action: 'golden.refused', result: 'refused', detail: { fields: ['items'] } });
  });
  it('creates once for the same idempotency key and keeps the audit free of test text', async () => {
    const s = await build();
    const a = await s.service.createGoldenSet(T1, body(), 'k1');
    expect((await s.service.createGoldenSet(T1, body(), 'k1')).id).toBe(a.id);
    expect(s.golden.sets.size).toBe(1);
    expect(JSON.stringify(s.rows)).not.toContain('Invoice 42');
  });
  it('asks for a run against a prompt version and a model, and answers with a queued run', async () => {
    const s = await build();
    const set = await s.service.createGoldenSet(ADMIN, body());
    const run = await s.service.runEvaluation(ADMIN, { golden_set_id: set.id }, { prompt_id: s.platformPrompt.id, provider_id: s.cloud.id, model: 'gpt-4o' });
    expect(run).toMatchObject({ goldenSetId: set.id, state: 'queued', promptId: s.platformPrompt.id, model: 'gpt-4o' });
    expect(s.rows.at(-1)).toMatchObject({ action: 'golden_run.requested', targetId: run.id });
  });
  it('allows one open run per set at a time', async () => {
    const s = await build();
    const set = await s.service.createGoldenSet(ADMIN, body());
    await s.service.runEvaluation(ADMIN, { golden_set_id: set.id }, { prompt_id: s.platformPrompt.id });
    expect(await code(s.service.runEvaluation(ADMIN, { golden_set_id: set.id }, { prompt_id: s.platformPrompt.id }))).toBe('RUN_IN_PROGRESS');
    expect(s.golden.runs.size).toBe(1);
  });
  it('only the owner can run a set: another tenant, the platform and a missing id are not found', async () => {
    const s = await build();
    const mine = await s.service.createGoldenSet(T1, body());
    const plat = await s.service.createGoldenSet(ADMIN, body());
    for (const [who, id] of [[T2, mine.id], [T1, plat.id], [ADMIN, mine.id], [T1, '00000000-0000-4000-8d00-0000000000ff']] as const) expect(await code(s.service.runEvaluation(who, { golden_set_id: id }, { prompt_id: s.ownPrompt.id }))).toBe('GOLDEN_SET_NOT_FOUND');
    expect(s.golden.runs.size).toBe(0);
  });
  it('names the field of a prompt or provider that is not known or not usable', async () => {
    const s = await build();
    const mine = await s.service.createGoldenSet(T1, body());
    const run = (p: Record<string, unknown>) => fields(s.service.runEvaluation(T1, { golden_set_id: mine.id }, p));
    expect(await run({ prompt_id: '00000000-0000-4000-a000-0000000000ff' })).toEqual(['prompt_id']);
    expect(await run({ prompt_id: s.draftPrompt.id })).toEqual(['prompt_id']);
    expect(await run({ provider_id: '00000000-0000-4000-9000-0000000000ff', model: 'm-1' })).toEqual(['provider_id']);
    expect(await run({})).toEqual(['(body)']);
    expect(await code(s.service.runEvaluation(T1, { golden_set_id: mine.id }, { provider_id: s.off.id, model: 'm-1' }))).toBe('PROVIDER_DISABLED');
    expect(await code(s.service.runEvaluation(T1, { golden_set_id: mine.id }, { prompt_id: s.platformPrompt.id }))).toBe('OK');
  });
  it('a tenant prompt is never usable by the platform, an own prompt always by its tenant', async () => {
    const s = await build();
    const mine = await s.service.createGoldenSet(T1, body());
    const plat = await s.service.createGoldenSet(ADMIN, body());
    expect(await fields(s.service.runEvaluation(ADMIN, { golden_set_id: plat.id }, { prompt_id: s.ownPrompt.id }))).toEqual(['prompt_id']);
    expect(await code(s.service.runEvaluation(T1, { golden_set_id: mine.id }, { prompt_id: s.ownPrompt.id }))).toBe('OK');
  });
  it('refuses a cloud provider for a tenant set to private models only, and allows a local one', async () => {
    const s = await build({ privateOnly: ['00000000-0000-4000-8000-000000000001'] });
    const mine = await s.service.createGoldenSet(T1, body());
    expect(await code(s.service.runEvaluation(T1, { golden_set_id: mine.id }, { provider_id: s.cloud.id, model: 'gpt-4o' }))).toBe('PRIVATE_MODELS_ONLY');
    expect(await code(s.service.runEvaluation(T1, { golden_set_id: mine.id }, { provider_id: s.local.id, model: 'llama' }))).toBe('OK');
    const plat = await s.service.createGoldenSet(ADMIN, body());
    expect(await code(s.service.runEvaluation(ADMIN, { golden_set_id: plat.id }, { provider_id: s.cloud.id, model: 'gpt-4o' }))).toBe('OK');
  });
  it('scores a finished run, saves it with the summary on the set, and compares the next run with it', async () => {
    const s = await build();
    const set = await s.service.createGoldenSet(ADMIN, body());
    const first = await s.service.runEvaluation(ADMIN, { golden_set_id: set.id }, { prompt_id: s.platformPrompt.id });
    const r1 = await s.service.completeRun(first.id, { 'doc-1': GOOD, 'doc-2': { number: '43', total: 200 } });
    expect([r1.accuracyPermille, r1.worseCount, r1.results.map((x) => x.change)]).toEqual([1000, 0, ['new', 'new']]);
    expect((await s.service.listGoldenSets(ADMIN, {})).items[0].lastRun).toMatchObject({ runId: first.id, accuracyPermille: 1000, worseCount: 0 });
    const second = await s.service.runEvaluation(ADMIN, { golden_set_id: set.id }, { prompt_id: s.platformPrompt.id });
    const r2 = await s.service.completeRun(second.id, { 'doc-1': { number: '42' }, 'doc-2': { number: '43', total: 200 } });
    expect([r2.accuracyPermille, r2.worseCount, r2.results.map((x) => x.change)]).toEqual([750, 1, ['worse', 'same']]);
    expect(s.golden.runs.get(second.id)).toMatchObject({ state: 'completed', comparedTo: first.id });
    expect(s.rows.filter((r) => r.action === 'golden_run.completed')).toHaveLength(2);
  });
  it('finishes a run once, and a failed run can be asked for again', async () => {
    const s = await build();
    const set = await s.service.createGoldenSet(T1, body());
    const run = await s.service.runEvaluation(T1, { golden_set_id: set.id }, { prompt_id: s.platformPrompt.id });
    await s.service.failRun(run.id);
    expect(s.golden.runs.get(run.id)?.state).toBe('failed');
    expect(await code(s.service.completeRun(run.id, {}))).toBe('RUN_NOT_OPEN');
    expect(await code(s.service.failRun(run.id))).toBe('RUN_NOT_OPEN');
    expect(await code(s.service.completeRun('00000000-0000-4000-8e00-0000000000ff', {}))).toBe('RUN_NOT_OPEN');
    const again = await s.service.runEvaluation(T1, { golden_set_id: set.id }, { prompt_id: s.platformPrompt.id });
    await s.service.completeRun(again.id, {});
    expect((await s.service.listGoldenSets(T1, {})).items[0].lastRun?.accuracyPermille).toBe(0);
  });
  it('refuses other roles and a closed tenant', async () => {
    const s = await build({ status: 'deleting' });
    expect(await code(s.service.listGoldenSets(OTHER, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.createGoldenSet(T1, body()))).toBe('TRANSITION_REFUSED');
    expect(await code(s.service.runEvaluation(T1, { golden_set_id: 'x' }, {}))).toBe('TRANSITION_REFUSED');
    expect(await code((await build()).service.listGoldenSets(ADMIN, { limit: 0 }))).toBe('VALIDATION_FAILED');
  });
  it('pages the list', async () => {
    const s = await build();
    for (const n of ['A1', 'A2', 'A3']) await s.service.createGoldenSet(ADMIN, body(n));
    const first = await s.service.listGoldenSets(ADMIN, { limit: 2 });
    expect(first.items).toHaveLength(2);
    expect((await s.service.listGoldenSets(ADMIN, { limit: 2, cursor: first.nextCursor })).items).toHaveLength(1);
  });
});
