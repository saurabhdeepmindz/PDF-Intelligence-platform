/**
 * @file    predefined-pipelines.service.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the pipelines service. In plain words: these tests prove who sees which pipelines, that a tenant never reaches another tenant pipeline, that a run makes one job with its steps for each document all or none, and that every action is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-005
 * @ac       AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01, AC-SEC-PADM-13-02, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @tc       TC-PIP01-005-J01
 * @subtask  ST-PIP01-005-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { READY_MADE, plain } from '../pipeline-rules';
import { InMemoryPipelines } from '../testing/in-memory-pipelines';
import { PredefinedPipelinesService } from './predefined-pipelines.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: '00000000-0000-4000-8000-000000000002', role: 'A4' };
const APP = { userId: '00000000-0000-4000-8000-0000000000a5', tenantId: T1.tenantId, role: 'A1' };
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const D = (n: number): string => `00000000-0000-4000-8000-0000000000d${n}`;
const READY = READY_MADE[1].id;
const MINE = '00000000-0000-4000-9000-0000000000c1';
const THEIRS = '00000000-0000-4000-9000-0000000000c2';

function build(opts: { status?: string; missing?: string[]; auditFails?: boolean; queueFails?: boolean; lane?: 'high' | 'normal' | 'low' } = {}) {
  const repo = new InMemoryPipelines();
  const own = (id: string, tenant: string, name: string) => repo.pipelines.set(id, { id, scopeKey: tenant, name, description: 'A copy.', steps: plain(['validate', 'extract']), predefined: false, version: 3, copyOf: READY, updatedAt: new Date() });
  own(MINE, T1.tenantId, 'mine'); own(THEIRS, T2.tenantId, 'theirs');
  const rows: Record<string, unknown>[] = [];
  const queued: { jobId: string }[] = [];
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const audit = { write: async (e: unknown) => { if (opts.auditFails && (e as { action: string }).action === 'pipeline.run_requested') throw new Error('AUDIT_DOWN'); rows.push(e as Record<string, unknown>); } };
  const service = new PredefinedPipelinesService(repo, { exists: async (_t, d) => !(opts.missing ?? []).includes(d) },
    { enqueue: async (jobs) => { if (opts.queueFails) throw new Error('QUEUE_DOWN'); queued.push(...jobs); } }, { statusOf: async () => opts.status ?? 'active' }, new RequestValidator(), audit, idem,
    { laneOf: async () => opts.lane ?? 'normal', offPeakOf: async () => ({ startHour: 20, endHour: 6 }) }, () => new Date('2026-12-14T10:00:00Z'));
  return { service, repo, rows, queued };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fields = (p: Promise<unknown>) => p.then(() => [] as string[], (e: { fields?: { field: string }[]; message: string }) => e.fields?.map((f) => f.field) ?? [e.message]);
const idOf = (id: string) => ({ pipeline_id: id });

describe('PredefinedPipelinesService list and get', () => {
  it('a tenant sees the six ready-made pipelines first and then its own; another tenant sees none of them', async () => {
    const s = build();
    const page = await s.service.listPipelines(T1, {});
    expect(page.items.map((p) => p.name)).toEqual(['extract-only', 'reviewed', 'scanned', 'scanned-extract-only', 'scanned-reviewed', 'standard', 'mine']);
    expect(page.items.slice(0, 6).every((p) => p.predefined && p.scope === 'platform')).toBe(true);
    expect(page.items[6]).toMatchObject({ scope: 'tenant', predefined: false, copyOf: READY, version: 3 });
    expect((await s.service.listPipelines(T2, {})).items.map((p) => p.name)).toContain('theirs');
    expect((await s.service.listPipelines(T2, {})).items.map((p) => p.name)).not.toContain('mine');
  });
  it('a platform administrator sees only the ready-made ones; an application caller reads too', async () => {
    const s = build();
    expect((await s.service.listPipelines(ADMIN, {})).items).toHaveLength(6);
    expect((await s.service.listPipelines(APP, {})).items).toHaveLength(7);
  });
  it('pages with a cursor and refuses a bad page size or cursor', async () => {
    const s = build();
    const a = await s.service.listPipelines(T1, { limit: 2 });
    expect(a.items).toHaveLength(2);
    const b = await s.service.listPipelines(T1, { limit: 10, cursor: a.nextCursor });
    expect(b.items.map((p) => p.name)).toEqual(['scanned', 'scanned-extract-only', 'scanned-reviewed', 'standard', 'mine']);
    expect(await fields(s.service.listPipelines(T1, { limit: 0 }))).toEqual(['limit']);
    expect(await fields(s.service.listPipelines(T1, { colour: 1 }))).toEqual(['colour']);
  });
  it('gets a ready-made pipeline with its steps in order, and its own', async () => {
    const s = build();
    expect(await s.service.getPipeline(T1, idOf(READY))).toMatchObject({ name: 'scanned', steps: plain(['validate', 'ocr', 'extract', 'structure']), predefined: true });
    expect((await s.service.getPipeline(T1, idOf(MINE))).name).toBe('mine');
  });
  it('another tenant pipeline, a platform administrator asking for a tenant pipeline and an unknown identifier are all not found, and the refusal is audited', async () => {
    const s = build();
    expect(await code(s.service.getPipeline(T1, idOf(THEIRS)))).toBe('PIPELINE_NOT_FOUND');
    expect(await code(s.service.getPipeline(ADMIN, idOf(MINE)))).toBe('PIPELINE_NOT_FOUND');
    expect(await code(s.service.getPipeline(T1, idOf('00000000-0000-4000-9000-0000000000ff')))).toBe('PIPELINE_NOT_FOUND');
    expect(s.rows.filter((r) => r.action === 'pipeline.refused' && r.result === 'refused')).toHaveLength(3);
  });
  it('a bad identifier is a validation failure naming the field; other roles are refused', async () => {
    const s = build();
    expect(await fields(s.service.getPipeline(T1, idOf("1' OR '1'='1")))).toEqual(['pipeline_id']);
    expect(await code(s.service.listPipelines(OTHER, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.getPipeline(OTHER, idOf(READY)))).toBe('FORBIDDEN');
  });
});

describe('PredefinedPipelinesService run', () => {
  it('makes one queued job with its steps for each document, on the version of the pipeline, and records it', async () => {
    const s = build();
    const r = await s.service.runPipeline(T1, idOf(MINE), { document_ids: [D(1), D(2)] });
    expect(r).toMatchObject({ pipelineId: MINE, pipelineVersion: 3 });
    expect(r.jobs).toHaveLength(2);
    expect(r.jobs[0]).toMatchObject({ documentId: D(1), state: 'queued', steps: [{ position: 0, step: 'validate', state: 'queued' }, { position: 1, step: 'extract', state: 'queued' }] });
    expect(s.repo.jobs.every((j) => j.tenantId === T1.tenantId)).toBe(true);
    expect(s.queued.map((q) => q.jobId)).toEqual(r.jobs.map((j) => j.jobId));
    expect(s.rows.at(-1)).toMatchObject({ action: 'pipeline.run_requested', tenantId: T1.tenantId, actorId: T1.userId, result: 'success', detail: { pipeline_id: MINE, pipeline_version: 3, documents: 2 } });
  });
  it('a ready-made pipeline can be run by any tenant', async () => {
    const s = build();
    expect((await s.service.runPipeline(T2, idOf(READY), { document_ids: [D(1)] })).jobs[0].steps.map((x) => x.step)).toEqual(['validate', 'ocr', 'extract', 'structure']);
  });
  it('a job keeps the version it started on when the pipeline changes later', async () => {
    const s = build();
    await s.service.runPipeline(T1, idOf(MINE), { document_ids: [D(1)] });
    const p = s.repo.pipelines.get(MINE);
    if (p) { p.version = 4; p.steps = plain(['validate', 'ocr', 'extract']); }
    expect(s.repo.jobs[0]).toMatchObject({ pipelineVersion: 3, steps: [{ step: 'validate' }, { step: 'extract' }] });
    expect((await s.service.runPipeline(T1, idOf(MINE), { document_ids: [D(2)] })).pipelineVersion).toBe(4);
  });
  it('refuses a platform administrator (no tenant) and other roles, and makes nothing', async () => {
    const s = build();
    expect(await code(s.service.runPipeline(ADMIN, idOf(READY), { document_ids: [D(1)] }))).toBe('FORBIDDEN');
    expect(await code(s.service.runPipeline(OTHER, idOf(READY), { document_ids: [D(1)] }))).toBe('FORBIDDEN');
    expect(s.repo.jobs).toHaveLength(0);
    expect(s.rows.at(-1)).toMatchObject({ action: 'pipeline.refused', result: 'refused' });
  });
  it('another tenant pipeline is not found and nothing is made', async () => {
    const s = build();
    expect(await code(s.service.runPipeline(T1, idOf(THEIRS), { document_ids: [D(1)] }))).toBe('PIPELINE_NOT_FOUND');
    expect(s.repo.jobs).toHaveLength(0);
  });
  it('a closed tenant cannot run', async () => {
    const s = build({ status: 'deleting' });
    expect(await code(s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1)] }))).toBe('TRANSITION_REFUSED');
  });
  it('names each document that is not a document of the tenant, and makes no job at all', async () => {
    const s = build({ missing: [D(2), D(3)] });
    expect(await fields(s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1), D(2), D(3)] }))).toEqual(['document_ids[1]', 'document_ids[2]']);
    expect(s.repo.jobs).toHaveLength(0);
  });
  it('refuses wrong bodies naming the field, with an audit entry of field names only', async () => {
    const s = build();
    expect(await fields(s.service.runPipeline(T1, idOf(READY), {}))).toEqual(['document_ids']);
    expect(await fields(s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1)], steps: ['publish'] }))).toEqual(['steps']);
    expect(await fields(s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1), D(1)] }))).toEqual(['document_ids']);
    expect(JSON.stringify(s.rows)).not.toContain(D(1));
  });
  it('a repeat with the same key returns the first answer and makes no second set of jobs', async () => {
    const s = build();
    const a = await s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1)] }, 'k1');
    const b = await s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1)] }, 'k1');
    expect(b).toEqual(a);
    expect(s.repo.jobs).toHaveLength(1);
  });
  it('all or none: when the audit entry cannot be written no job is left', async () => {
    const s = build({ auditFails: true });
    expect(await code(s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1), D(2)] }))).toBe('AUDIT_DOWN');
    expect(s.repo.jobs).toHaveLength(0);
    expect(s.queued).toHaveLength(0);
  });
  it('when the queue is down the jobs stay queued in the database and the run still answers', async () => {
    const s = build({ queueFails: true });
    expect((await s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1)] })).jobs).toHaveLength(1);
    expect(s.repo.jobs).toHaveLength(1);
  });

  it('puts the jobs in the lane of the tenant, and starts them now when no time is asked', async () => {
    const s = build({ lane: 'high' });
    const run = await s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1)] });
    expect(run.jobs[0]).toMatchObject({ priority: 'high', runAfter: undefined });
  });
  it('holds the jobs until the time asked, or until the next off-peak period (FR-139.2)', async () => {
    const s = build();
    expect((await s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1)], run_at: '2026-12-15T09:00:00Z' })).jobs[0].runAfter).toEqual(new Date('2026-12-15T09:00:00Z'));
    expect((await s.service.runPipeline(T1, idOf(READY), { document_ids: [D(2)], off_peak: true })).jobs[0].runAfter).toEqual(new Date('2026-12-14T20:00:00Z'));
  });
  it('refuses a time in the past, a time together with off-peak, and wrong types, naming the field, and makes nothing', async () => {
    const s = build();
    expect(await fields(s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1)], run_at: '2026-12-14T09:00:00Z' }))).toEqual(['run_at']);
    expect(await fields(s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1)], run_at: '2026-12-15T09:00:00Z', off_peak: true }))).toEqual(['off_peak']);
    expect(await fields(s.service.runPipeline(T1, idOf(READY), { document_ids: [D(1)], run_at: 5, off_peak: 'yes' }))).toEqual(['run_at', 'off_peak']);
    expect(s.repo.jobs).toHaveLength(0);
  });
});
