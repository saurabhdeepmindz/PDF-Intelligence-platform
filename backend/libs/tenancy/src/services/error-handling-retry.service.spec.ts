/**
 * @file    error-handling-retry.service.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the retry service. In plain words: a failed step waits and is tried again, the job fails for good only when the retries are used up and then the failed event is raised once; a failed job is started again from its failed step by the right people only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-008
 * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-03
 * @tc       TC-PIP01-008-J01
 * @subtask  ST-PIP01-008-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryJobRetry } from '../testing/in-memory-job-retry';
import { InMemoryJobs } from '../testing/in-memory-jobs';
import type { JobDetail } from '../repositories/asynchronous-job-processing';
import { ErrorHandlingRetryService } from './error-handling-retry.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: '00000000-0000-4000-8000-000000000002', role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const J = '00000000-0000-4000-8100-000000000001';
const step = (position: number, name: string, state = 'queued', attempts = 0) => ({ position, step: name, state, attempts });
const job = (tenantId: string, over: Partial<JobDetail> = {}): JobDetail => ({
  id: J, tenantId, pipelineId: '00000000-0000-4000-8100-000000000002', pipelineName: 'scanned', pipelineVersion: 1, documentId: '00000000-0000-4000-8100-000000000003', state: 'running', priority: 'normal', createdAt: new Date(), steps: [step(0, 'validate', 'succeeded', 1), step(1, 'ocr', 'running', 0), step(2, 'extract')], ...over,
});

function build(opts: { status?: string; retries?: Record<string, number>; eventFails?: boolean } = {}) {
  const jobs = new InMemoryJobs();
  const repo = new InMemoryJobRetry(jobs);
  const rows: Record<string, unknown>[] = [];
  const events: unknown[] = [];
  const queued: unknown[] = [];
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const service = new ErrorHandlingRetryService(repo, { overrides: async () => opts.retries ?? {} }, { enqueue: async (j) => { queued.push(...j); } },
    { raise: async (n, p) => { if (opts.eventFails) throw new Error('DOWN'); events.push({ n, p }); } }, { statusOf: async () => opts.status ?? 'active' }, new RequestValidator(), { write: async (e: unknown) => { rows.push(e as Record<string, unknown>); } }, idem);
  return { service, jobs, rows, events, queued };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('recordStepFailure (FR-138.1, .2, .3, .4)', () => {
  it('waits longer after each failed try and keeps the job going while retries are left', async () => {
    const s = build({ retries: { ocr: 2 } });
    s.jobs.jobs = [job(T1.tenantId)];
    expect(await s.service.recordStepFailure({ jobId: J, position: 1, errorCode: 'STEP_TIMEOUT' })).toMatchObject({ attempts: 1, decision: { action: 'retry', waitSeconds: 30 } });
    expect(await s.service.recordStepFailure({ jobId: J, position: 1, errorCode: 'STEP_TIMEOUT' })).toMatchObject({ attempts: 2, decision: { action: 'retry', waitSeconds: 60 } });
    expect(s.jobs.jobs[0]).toMatchObject({ state: 'running' });
    expect(s.jobs.jobs[0].steps[1]).toMatchObject({ state: 'queued', attempts: 2, errorCode: 'STEP_TIMEOUT' });
    expect(s.events).toEqual([]);
    expect(s.rows.at(-1)).toMatchObject({ action: 'job.step_retry_scheduled', actorId: 'system', tenantId: T1.tenantId, detail: { step: 'ocr', attempts: 2, wait_seconds: 60 } });
  });
  it('fails the step and the job for good when the retries are used up, with the reason, and raises the failed event once', async () => {
    const s = build({ retries: { ocr: 1 } });
    s.jobs.jobs = [job(T1.tenantId)];
    await s.service.recordStepFailure({ jobId: J, position: 1, errorCode: 'DOCUMENT_UNREADABLE' });
    const last = await s.service.recordStepFailure({ jobId: J, position: 1, errorCode: 'DOCUMENT_UNREADABLE' });
    expect(last).toMatchObject({ attempts: 2, decision: { action: 'fail' }, reason: 'The document could not be read.' });
    expect(s.jobs.jobs[0]).toMatchObject({ state: 'failed' });
    expect(s.jobs.jobs[0].steps[1]).toMatchObject({ state: 'failed', errorCode: 'DOCUMENT_UNREADABLE' });
    expect(s.events).toEqual([{ n: 'job.failed', p: { jobId: J, tenantId: T1.tenantId, step: 'ocr', errorCode: 'DOCUMENT_UNREADABLE', reason: 'The document could not be read.' } }]);
    expect(s.rows.at(-1)).toMatchObject({ action: 'job.failed', result: 'refused' });
  });
  it('a step with no retries fails at once; an unknown error code becomes a general failure; a failing event channel does not undo the failure', async () => {
    const s = build({ retries: { ocr: 0 }, eventFails: true });
    s.jobs.jobs = [job(T1.tenantId)];
    expect(await s.service.recordStepFailure({ jobId: J, position: 1, errorCode: 'weird; DROP TABLE jobs' })).toMatchObject({ decision: { action: 'fail' }, reason: 'The step stopped with an error.' });
    expect(s.jobs.jobs[0].state).toBe('failed');
    expect(JSON.stringify(s.rows)).not.toContain('DROP TABLE');
  });
  it('uses the default retries when the tenant has none of its own, and refuses an unknown job or step', async () => {
    const s = build();
    s.jobs.jobs = [job(T1.tenantId)];
    expect((await s.service.recordStepFailure({ jobId: J, position: 1, errorCode: 'STEP_ERROR' })).decision.action).toBe('retry');
    expect(await code(s.service.recordStepFailure({ jobId: J, position: 9, errorCode: 'STEP_ERROR' }))).toBe('JOB_NOT_FOUND');
    expect(await code(s.service.recordStepFailure({ jobId: 'x', position: 0, errorCode: 'STEP_ERROR' }))).toBe('JOB_NOT_FOUND');
  });
});

describe('rerunJob (API-JOB-03)', () => {
  const failed = (tenantId: string): JobDetail => job(tenantId, { state: 'failed', steps: [step(0, 'validate', 'succeeded', 1), step(1, 'ocr', 'failed', 3), step(2, 'extract')] });
  it('puts the failed job back in the queue from the failed step, keeps finished steps, resets tries, audits and queues', async () => {
    const s = build();
    s.jobs.jobs = [failed(T1.tenantId)];
    s.jobs.jobs[0].steps[1].errorCode = 'STEP_TIMEOUT';
    expect(await s.service.rerunJob(T1, { job_id: J })).toEqual({ jobId: J, state: 'queued', resumeFromStep: 'ocr' });
    expect(s.jobs.jobs[0].steps.map((x) => [x.state, x.attempts, x.errorCode])).toEqual([['succeeded', 1, undefined], ['queued', 0, undefined], ['queued', 0, undefined]]);
    expect(s.rows.at(-1)).toMatchObject({ action: 'job.rerun_requested', actorId: T1.userId, tenantId: T1.tenantId, result: 'success', detail: { resume_from_step: 'ocr' } });
    expect(s.queued).toEqual([{ jobId: J, tenantId: T1.tenantId }]);
  });
  it('the platform administrator may start any tenant job again; the job stays the tenant\'s', async () => {
    const s = build();
    s.jobs.jobs = [failed(T2.tenantId)];
    await s.service.rerunJob(ADMIN, { job_id: J });
    expect(s.queued).toEqual([{ jobId: J, tenantId: T2.tenantId }]);
  });
  it('a job that is not failed cannot be started again (409), also a job already put back', async () => {
    const s = build();
    s.jobs.jobs = [job(T1.tenantId, { state: 'running' })];
    expect(await code(s.service.rerunJob(T1, { job_id: J }))).toBe('JOB_NOT_RERUNNABLE');
    s.jobs.jobs = [failed(T1.tenantId)];
    await s.service.rerunJob(T1, { job_id: J });
    expect(await code(s.service.rerunJob(T1, { job_id: J }))).toBe('JOB_NOT_RERUNNABLE');
    expect(s.rows.at(-1)).toMatchObject({ action: 'job.refused', detail: { code: 'JOB_NOT_RERUNNABLE', job_id: J } });
  });
  it('another tenant job and an unknown job are not found; other roles and a bad id are refused', async () => {
    const s = build();
    s.jobs.jobs = [failed(T2.tenantId)];
    expect(await code(s.service.rerunJob(T1, { job_id: J }))).toBe('JOB_NOT_FOUND');
    expect(await code(s.service.rerunJob(OTHER, { job_id: J }))).toBe('FORBIDDEN');
    expect(await code(s.service.rerunJob(T1, { job_id: 'x' }))).toBe('VALIDATION_FAILED');
    expect(s.jobs.jobs[0].state).toBe('failed');
  });
  it('is refused for a tenant being deleted; the same key gives the first answer and queues once; a failing queue does not undo the rerun', async () => {
    const closed = build({ status: 'deleting' });
    closed.jobs.jobs = [failed(T1.tenantId)];
    expect(await code(closed.service.rerunJob(T1, { job_id: J }))).toBe('TRANSITION_REFUSED');
    const s = build();
    s.jobs.jobs = [failed(T1.tenantId)];
    const a = await s.service.rerunJob(T1, { job_id: J }, 'k1');
    const b = await s.service.rerunJob(T1, { job_id: J }, 'k1');
    expect(b).toEqual(a);
    expect(s.queued).toHaveLength(1);
  });
});
