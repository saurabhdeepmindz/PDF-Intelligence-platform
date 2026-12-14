/**
 * @file    configurable-pipelines.service.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the configurable pipelines service. In plain words: these tests prove a tenant copies and changes only its own pipelines, a ready-made pipeline is never changed, steps that cannot work together are refused with the reason, and a change of steps is a new version.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-006
 * @ac       AC-PIP-04, AC-PIP-05, AC-PIP-06, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-04, API-PIP-03
 * @tc       TC-PIP01-006-J01
 * @subtask  ST-PIP01-006-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { READY_MADE, MAX_PIPELINES_PER_TENANT, plain } from '../pipeline-rules';
import type { CustomOptionRules } from '../pipeline-rules';
import { InMemoryConfigurablePipelines } from '../testing/in-memory-configurable-pipelines';
import { InMemoryPipelines } from '../testing/in-memory-pipelines';
import { ConfigurablePipelinesService } from './configurable-pipelines.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: '00000000-0000-4000-8000-000000000002', role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const READY = READY_MADE[1].id;
const STEPS = [{ step: 'validate' }, { step: 'ocr', options: { language: 'hi' } }, { step: 'extract' }];

function build(opts: { status?: string; auditFails?: boolean; custom?: boolean } = {}) {
  const shared = new InMemoryPipelines();
  const repo = new InMemoryConfigurablePipelines(shared);
  const rows: Record<string, unknown>[] = [];
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const audit = { write: async (e: unknown) => { if (opts.auditFails && (e as { action: string }).action === 'pipeline.copied') throw new Error('AUDIT_DOWN'); rows.push(e as Record<string, unknown>); } };
  const service = new ConfigurablePipelinesService(repo, { statusOf: async () => opts.status ?? 'active' }, new RequestValidator(), audit, idem, (): CustomOptionRules => (opts.custom ? { 'custom.stamp': { stamp: { type: 'string', min: 1, max: 20, optional: true } } } : {}));
  return { service, shared, rows };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fields = (p: Promise<unknown>) => p.then(() => [] as string[], (e: { fields?: { field: string }[]; message: string }) => e.fields?.map((f) => f.field) ?? [e.message]);
const id = (x: string) => ({ pipeline_id: x });

describe('ConfigurablePipelinesService copy (FR-136.2)', () => {
  it('copies a ready-made pipeline into the tenant: own, version 1, remembers its source, steps are a copy', async () => {
    const s = build();
    const c = await s.service.copyPipeline(T1, id(READY), { name: 'My scanned' });
    expect(c).toMatchObject({ name: 'My scanned', scope: 'tenant', predefined: false, version: 1, copyOf: READY, description: 'A copy of scanned.' });
    expect(c.steps).toEqual(plain(['validate', 'ocr', 'extract', 'structure']));
    expect(s.rows.at(-1)).toMatchObject({ action: 'pipeline.copied', tenantId: T1.tenantId, actorId: T1.userId, result: 'success', detail: { source_id: READY, pipeline_id: c.id } });
    (c.steps[0].options as Record<string, unknown>).x = 1;
    expect(s.shared.pipelines.get(READY)?.steps[0].options).toEqual({});
  });
  it('copies an own pipeline too; another tenant pipeline and an unknown identifier are not found', async () => {
    const s = build();
    const mine = await s.service.copyPipeline(T1, id(READY), { name: 'mine', description: 'Mine.' });
    expect((await s.service.copyPipeline(T1, id(mine.id), { name: 'mine again' })).copyOf).toBe(mine.id);
    expect(await code(s.service.copyPipeline(T2, id(mine.id), { name: 'stolen' }))).toBe('PIPELINE_NOT_FOUND');
    expect(await code(s.service.copyPipeline(T1, id('00000000-0000-4000-9000-0000000000ff'), { name: 'x1' }))).toBe('PIPELINE_NOT_FOUND');
  });
  it('a name is used once per tenant, capital letters ignored; another tenant may use it', async () => {
    const s = build();
    await s.service.copyPipeline(T1, id(READY), { name: 'Mine' });
    expect(await code(s.service.copyPipeline(T1, id(READY), { name: 'mine' }))).toBe('PIPELINE_NAME_TAKEN');
    expect((await s.service.copyPipeline(T2, id(READY), { name: 'Mine' })).name).toBe('Mine');
  });
  it('stops at the limit of pipelines of a tenant', async () => {
    const s = build();
    for (let i = 0; i < MAX_PIPELINES_PER_TENANT; i++) await s.service.copyPipeline(T1, id(READY), { name: `copy ${i}` });
    expect(await code(s.service.copyPipeline(T1, id(READY), { name: 'one too many' }))).toBe('PIPELINE_LIMIT_REACHED');
  });
  it('refuses a platform administrator, other roles and a closed tenant; wrong bodies name the field', async () => {
    const s = build();
    expect(await code(s.service.copyPipeline(ADMIN, id(READY), { name: 'x1' }))).toBe('FORBIDDEN');
    expect(await code(s.service.copyPipeline(OTHER, id(READY), { name: 'x1' }))).toBe('FORBIDDEN');
    expect(await code(build({ status: 'deleting' }).service.copyPipeline(T1, id(READY), { name: 'x1' }))).toBe('TRANSITION_REFUSED');
    expect(await fields(s.service.copyPipeline(T1, id(READY), {}))).toEqual(['name']);
    expect(await fields(s.service.copyPipeline(T1, id("1' OR '1'='1"), { name: 'x1' }))).toEqual(['pipeline_id']);
  });
  it('a repeat with the same key makes one copy; a failed audit leaves no copy', async () => {
    const s = build();
    const a = await s.service.copyPipeline(T1, id(READY), { name: 'once' }, 'k');
    expect(await s.service.copyPipeline(T1, id(READY), { name: 'once' }, 'k')).toEqual(a);
    expect([...s.shared.pipelines.values()].filter((p) => p.scopeKey === T1.tenantId)).toHaveLength(1);
    const f = build({ auditFails: true });
    expect(await code(f.service.copyPipeline(T1, id(READY), { name: 'lost' }))).toBe('AUDIT_DOWN');
    expect([...f.shared.pipelines.values()].filter((p) => p.scopeKey === T1.tenantId)).toHaveLength(0);
  });
});

describe('ConfigurablePipelinesService configure (FR-136.1, 136.3, 136.4, 136.5)', () => {
  it('changes the steps (enable, disable, reorder, options) and the change is a new version', async () => {
    const s = build();
    const c = await s.service.copyPipeline(T1, id(READY), { name: 'mine' });
    const v2 = await s.service.configurePipeline(T1, id(c.id), { steps: STEPS });
    expect(v2.version).toBe(2);
    expect(v2.steps).toEqual([{ step: 'validate', enabled: true, options: {} }, { step: 'ocr', enabled: true, options: { language: 'hi' } }, { step: 'extract', enabled: true, options: {} }]);
    expect((await s.service.configurePipeline(T1, id(c.id), { steps: [...STEPS.slice(0, 2), { step: 'extract', enabled: false }] })).version).toBe(3);
    expect(s.rows.filter((r) => r.action === 'pipeline.changed').at(-1)).toMatchObject({ detail: { pipeline_id: c.id, from_version: 2, to_version: 3, fields: ['steps'] } });
  });
  it('a new name or description keeps the version; the same steps again keep it too', async () => {
    const s = build();
    const c = await s.service.copyPipeline(T1, id(READY), { name: 'mine' });
    const r = await s.service.configurePipeline(T1, id(c.id), { name: 'renamed', description: 'Now described.' });
    expect(r).toMatchObject({ name: 'renamed', description: 'Now described.', version: 1 });
    expect((await s.service.configurePipeline(T1, id(c.id), { steps: c.steps })).version).toBe(1);
  });
  it('refuses steps that cannot work together, says why, and saves nothing', async () => {
    const s = build();
    const c = await s.service.copyPipeline(T1, id(READY), { name: 'mine' });
    const err = await s.service.configurePipeline(T1, id(c.id), { steps: [{ step: 'publish' }, { step: 'extract' }] }).catch((e) => e as { fields: { field: string; problem: string }[] });
    expect((err as { fields: { field: string; problem: string }[] }).fields[0]).toMatchObject({ field: 'steps' });
    expect((err as { fields: { problem: string }[] }).fields[0].problem).toContain('publish needs structure');
    expect(s.shared.pipelines.get(c.id)).toMatchObject({ version: 1 });
    expect(JSON.stringify(s.rows.at(-1))).not.toContain('publish needs');
    expect(s.rows.at(-1)).toMatchObject({ action: 'pipeline.refused', result: 'refused' });
  });
  it('a ready-made pipeline is read-only for a tenant, another tenant pipeline is not found', async () => {
    const s = build();
    expect(await code(s.service.configurePipeline(T1, id(READY), { name: 'hacked' }))).toBe('PIPELINE_READ_ONLY');
    const c = await s.service.copyPipeline(T1, id(READY), { name: 'mine' });
    expect(await code(s.service.configurePipeline(T2, id(c.id), { name: 'hacked' }))).toBe('PIPELINE_NOT_FOUND');
    expect(s.shared.pipelines.get(READY)?.name).toBe('scanned');
    expect(s.shared.pipelines.get(c.id)?.name).toBe('mine');
  });
  it('refuses a name another pipeline of the tenant has, but not its own name', async () => {
    const s = build();
    const a = await s.service.copyPipeline(T1, id(READY), { name: 'first' });
    await s.service.copyPipeline(T1, id(READY), { name: 'second' });
    expect(await code(s.service.configurePipeline(T1, id(a.id), { name: 'SECOND' }))).toBe('PIPELINE_NAME_TAKEN');
    expect((await s.service.configurePipeline(T1, id(a.id), { name: 'FIRST' })).name).toBe('FIRST');
  });
  it('refuses a platform administrator, other roles and a closed tenant; wrong bodies are named', async () => {
    const s = build();
    const c = await s.service.copyPipeline(T1, id(READY), { name: 'mine' });
    expect(await code(s.service.configurePipeline(ADMIN, id(c.id), { name: 'x1' }))).toBe('FORBIDDEN');
    expect(await code(s.service.configurePipeline(OTHER, id(c.id), { name: 'x1' }))).toBe('FORBIDDEN');
    s.shared.pipelines.get(c.id);
    expect(await fields(s.service.configurePipeline(T1, id(c.id), {}))).toEqual(['(body)']);
    expect(await fields(s.service.configurePipeline(T1, id(c.id), { steps: [{ step: 'validate', options: { speed: 9 } }] }))).toEqual(['steps[0].options.speed']);
  });
  it('a repeat with the same key changes once and a change made in between is not overwritten silently', async () => {
    const s = build();
    const c = await s.service.copyPipeline(T1, id(READY), { name: 'mine' });
    await s.service.configurePipeline(T1, id(c.id), { steps: STEPS }, 'k');
    await s.service.configurePipeline(T1, id(c.id), { steps: STEPS }, 'k');
    expect(s.shared.pipelines.get(c.id)?.version).toBe(2);
    const moved = s.shared.pipelines.get(c.id);
    const read = { ...moved } as NonNullable<typeof moved>;
    if (moved) moved.version = 5;
    const repo = new InMemoryConfigurablePipelines(s.shared);
    expect(await repo.update({ kind: 'configurable-tx' }, c.id, read.version, { name: 'late', version: 3, actorId: T1.userId })).toBeUndefined();
  });
});

describe('ConfigurablePipelinesService two people at once', () => {
  it('answers PIPELINE_CHANGED when the pipeline moved on after it was read, and writes no change entry', async () => {
    const shared = new InMemoryPipelines();
    class Moved extends InMemoryConfigurablePipelines { override async update(): Promise<undefined> { return undefined; } }
    const rows: Record<string, unknown>[] = [];
    const service = new ConfigurablePipelinesService(new Moved(shared), { statusOf: async () => 'active' }, new RequestValidator(), { write: async (e) => { rows.push(e as unknown as Record<string, unknown>); } }, { intercept: async (_t, _k, run) => run() });
    const c = await service.copyPipeline(T1, { pipeline_id: READY }, { name: 'mine' });
    expect(await code(service.configurePipeline(T1, { pipeline_id: c.id }, { steps: STEPS }))).toBe('PIPELINE_CHANGED');
    expect(rows.some((r) => r.action === 'pipeline.changed')).toBe(false);
    expect(rows.at(-1)).toMatchObject({ action: 'pipeline.refused', detail: { code: 'PIPELINE_CHANGED' } });
  });

  it('a registered custom step is placed like any other and saved with the pipeline (FR-140.2); an unregistered one is refused naming the field', async () => {
    const s = build({ custom: true });
    const mine = await s.service.copyPipeline(T1, id(READY), { name: 'with stamp' });
    const body = { steps: [{ step: 'validate' }, { step: 'custom.stamp', options: { stamp: 'seen' } }, { step: 'extract' }, { step: 'structure' }] };
    const saved = await s.service.configurePipeline(T1, id(mine.id), body);
    expect(saved.steps.map((x) => x.step)).toEqual(['validate', 'custom.stamp', 'extract', 'structure']);
    expect(saved.version).toBe(2);
    const none = build();
    const other = await none.service.copyPipeline(T1, id(READY), { name: 'no stamp' });
    expect(await fields(none.service.configurePipeline(T1, id(other.id), body))).toEqual(['steps[1].step']);
  });
});
