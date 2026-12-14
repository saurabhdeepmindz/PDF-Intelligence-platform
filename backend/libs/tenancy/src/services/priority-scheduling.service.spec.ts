/**
 * @file    priority-scheduling.service.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the scheduling service. In plain words: workers get queued jobs by lane with ageing, and a job is cancelled only when queued or running and only by its own tenant or the platform administrator.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-009
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-05
 * @tc       TC-PIP01-009-J01
 * @subtask  ST-PIP01-009-BE-02
 */


import { RequestValidator } from '@pdf/security';
import type { JobDetail } from '../repositories/asynchronous-job-processing';
import { InMemoryJobScheduling } from '../testing/in-memory-job-scheduling';
import { InMemoryJobs } from '../testing/in-memory-jobs';
import { PrioritySchedulingService } from './priority-scheduling.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: '00000000-0000-4000-8000-000000000002', role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const NOW = new Date('2026-12-14T10:00:00Z');
const jid = (n: number) => `00000000-0000-4000-8100-0000000000${String(n).padStart(2, '0')}`;
const job = (n: number, tenantId: string, over: Partial<JobDetail> = {}): JobDetail => ({
  id: jid(n), tenantId, pipelineId: jid(90), pipelineName: 'standard', pipelineVersion: 1, documentId: jid(80 + n), state: 'queued', priority: 'normal', createdAt: new Date(NOW.getTime() - 60_000),
  steps: [{ position: 0, step: 'validate', state: 'queued', attempts: 0 }, { position: 1, step: 'extract', state: 'queued', attempts: 0 }], ...over,
});
function build() {
  const jobs = new InMemoryJobs();
  const rows: Record<string, unknown>[] = [];
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const service = new PrioritySchedulingService(new InMemoryJobScheduling(jobs), new RequestValidator(), { write: async (e: unknown) => { rows.push(e as Record<string, unknown>); } }, idem, () => NOW);
  return { service, jobs, rows };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('nextJobs (FR-139)', () => {
  it('hands out high lane first, skips scheduled and running jobs, and respects the limit', async () => {
    const s = build();
    s.jobs.jobs = [job(1, T1.tenantId, { priority: 'low' }), job(2, T2.tenantId, { priority: 'high' }), job(3, T1.tenantId), job(4, T1.tenantId, { priority: 'high', runAfter: new Date(NOW.getTime() + 3600_000) }), job(5, T1.tenantId, { priority: 'high', state: 'running' })];
    expect((await s.service.nextJobs(10)).map((j) => j.jobId)).toEqual([jid(2), jid(3), jid(1)]);
    expect((await s.service.nextJobs(1)).map((j) => j.jobId)).toEqual([jid(2)]);
    expect(await s.service.nextJobs(0)).toEqual([]);
  });
  it('a low job that has waited long enough goes before a fresh high job', async () => {
    const s = build();
    s.jobs.jobs = [job(1, T1.tenantId, { priority: 'low', createdAt: new Date(NOW.getTime() - 45 * 60_000) }), job(2, T1.tenantId, { priority: 'high', createdAt: NOW })];
    expect((await s.service.nextJobs(2)).map((j) => j.jobId)).toEqual([jid(1), jid(2)]);
  });
});

describe('cancelJob (API-JOB-05)', () => {
  it('cancels a queued job and its steps, audits who and what', async () => {
    const s = build();
    s.jobs.jobs = [job(1, T1.tenantId)];
    expect(await s.service.cancelJob(T1, { job_id: jid(1) })).toEqual({ jobId: jid(1), state: 'cancelled' });
    expect(s.jobs.jobs[0].steps.map((x) => x.state)).toEqual(['cancelled', 'cancelled']);
    expect(s.rows.at(-1)).toMatchObject({ action: 'job.cancelled', actorId: T1.userId, tenantId: T1.tenantId, targetId: jid(1), result: 'success', detail: { was: 'queued' } });
  });
  it('cancels a running job but keeps its finished steps finished', async () => {
    const s = build();
    s.jobs.jobs = [job(1, T1.tenantId, { state: 'running', steps: [{ position: 0, step: 'validate', state: 'succeeded', attempts: 1 }, { position: 1, step: 'extract', state: 'running', attempts: 1 }] })];
    await s.service.cancelJob(T1, { job_id: jid(1) });
    expect(s.jobs.jobs[0].steps.map((x) => x.state)).toEqual(['succeeded', 'cancelled']);
  });
  it('a finished, failed or already cancelled job cannot be cancelled', async () => {
    const s = build();
    s.jobs.jobs = [job(1, T1.tenantId, { state: 'succeeded' }), job(2, T1.tenantId, { state: 'failed' })];
    expect(await code(s.service.cancelJob(T1, { job_id: jid(1) }))).toBe('JOB_NOT_CANCELLABLE');
    expect(await code(s.service.cancelJob(T1, { job_id: jid(2) }))).toBe('JOB_NOT_CANCELLABLE');
    s.jobs.jobs.push(job(3, T1.tenantId));
    await s.service.cancelJob(T1, { job_id: jid(3) });
    expect(await code(s.service.cancelJob(T1, { job_id: jid(3) }))).toBe('JOB_NOT_CANCELLABLE');
    expect(s.rows.at(-1)).toMatchObject({ action: 'job.refused', result: 'refused', detail: { code: 'JOB_NOT_CANCELLABLE', job_id: jid(3) } });
  });
  it('another tenant job and an unknown job are not found; the platform administrator may cancel any; other roles and a bad id are refused', async () => {
    const s = build();
    s.jobs.jobs = [job(1, T2.tenantId)];
    expect(await code(s.service.cancelJob(T1, { job_id: jid(1) }))).toBe('JOB_NOT_FOUND');
    expect(await code(s.service.cancelJob(T1, { job_id: jid(2) }))).toBe('JOB_NOT_FOUND');
    expect(await code(s.service.cancelJob(OTHER, { job_id: jid(1) }))).toBe('FORBIDDEN');
    expect(await code(s.service.cancelJob(T1, { job_id: 'x' }))).toBe('VALIDATION_FAILED');
    expect(s.jobs.jobs[0].state).toBe('queued');
    await s.service.cancelJob(ADMIN, { job_id: jid(1) });
    expect(s.jobs.jobs[0].state).toBe('cancelled');
  });
  it('the same key gives the first answer', async () => {
    const s = build();
    s.jobs.jobs = [job(1, T1.tenantId)];
    const a = await s.service.cancelJob(T1, { job_id: jid(1) }, 'k');
    expect(await s.service.cancelJob(T1, { job_id: jid(1) }, 'k')).toEqual(a);
  });
});
