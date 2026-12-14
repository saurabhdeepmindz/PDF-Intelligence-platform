/**
 * @file    processing-logs.service.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the log service. In plain words: lines are added and read in order, each shows step, times, result and a plain reason; a tenant reads only its own jobs and the platform support any; lines past the keeping time are removed; the other job services write their lines.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-012
 * @ac       AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-04
 * @tc       TC-PIP01-012-J01
 * @subtask  ST-PIP01-012-BE-02
 */


import { RequestValidator } from '@pdf/security';
import type { JobDetail } from '../repositories/asynchronous-job-processing';
import { InMemoryJobRetry } from '../testing/in-memory-job-retry';
import { InMemoryJobScheduling } from '../testing/in-memory-job-scheduling';
import { InMemoryJobs } from '../testing/in-memory-jobs';
import { InMemoryLogs } from '../testing/in-memory-logs';
import { ErrorHandlingRetryService } from './error-handling-retry.service';
import { PrioritySchedulingService } from './priority-scheduling.service';
import { ProcessingLogsService } from './processing-logs.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: '00000000-0000-4000-8000-000000000002', role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const J = '00000000-0000-4000-8100-000000000001';
const job = (tenantId: string, over: Partial<JobDetail> = {}): JobDetail => ({
  id: J, tenantId, pipelineId: '00000000-0000-4000-8100-000000000002', pipelineName: 'scanned', pipelineVersion: 1, documentId: '00000000-0000-4000-8100-000000000003', state: 'running', priority: 'normal', createdAt: new Date(),
  steps: [{ position: 0, step: 'validate', state: 'succeeded', attempts: 1 }, { position: 1, step: 'ocr', state: 'running', attempts: 0 }], ...over,
});
function build(opts: { days?: number } = {}) {
  const jobs = new InMemoryJobs();
  const logs = new InMemoryLogs();
  let now = new Date('2026-12-14T10:00:00Z');
  logs.now = () => now;
  const rows: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { rows.push(e as Record<string, unknown>); } };
  const service = new ProcessingLogsService(logs, jobs, { daysOf: async () => opts.days }, new RequestValidator(), audit, () => now);
  return { service, jobs, logs, rows, setNow: (d: Date) => { now = d; } };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const idem = { intercept: async <T>(_t: string, _k: string | undefined, run: () => Promise<T>): Promise<T> => run() };

describe('listLogs (API-JOB-04)', () => {
  it('shows the lines oldest first with step, start and end, result and a plain reason for an error', async () => {
    const s = build();
    s.jobs.jobs = [job(T1.tenantId)];
    const at = new Date('2026-12-14T09:00:00Z');
    await s.service.record({ jobId: J, tenantId: T1.tenantId, position: 1, step: 'ocr', event: 'step.started', result: 'info', startedAt: at });
    await s.service.record({ jobId: J, tenantId: T1.tenantId, position: 1, step: 'ocr', event: 'step.failed', result: 'failed', errorCode: 'STEP_TIMEOUT', attempt: 2, startedAt: at, finishedAt: new Date(at.getTime() + 60_000) });
    const r = await s.service.listLogs(T1, { job_id: J }, {});
    expect(r.items.map((l) => [l.event, l.result, l.step, l.errorCode, l.reason])).toEqual([['step.started', 'info', 'ocr', undefined, undefined], ['step.failed', 'failed', 'ocr', 'STEP_TIMEOUT', 'The step ran longer than its time limit.']]);
    expect(r.items[1]).toMatchObject({ attempt: 2, startedAt: at, finishedAt: new Date('2026-12-14T09:01:00Z') });
  });
  it('filters by step and result and pages with a cursor', async () => {
    const s = build();
    s.jobs.jobs = [job(T1.tenantId)];
    for (const [step, result] of [['validate', 'ok'], ['ocr', 'failed'], ['ocr', 'ok'], ['extract', 'ok']] as const) await s.service.record({ jobId: J, tenantId: T1.tenantId, step, event: 'step.finished', result });
    expect((await s.service.listLogs(T1, { job_id: J }, { step: 'ocr' })).items).toHaveLength(2);
    expect((await s.service.listLogs(T1, { job_id: J }, { result: 'failed' })).items).toHaveLength(1);
    const a = await s.service.listLogs(T1, { job_id: J }, { limit: 3 });
    const b = await s.service.listLogs(T1, { job_id: J }, { limit: 3, cursor: a.nextCursor });
    expect([...a.items, ...b.items].map((l) => l.step)).toEqual(['validate', 'ocr', 'ocr', 'extract']);
    expect(b.nextCursor).toBeUndefined();
  });
  it('a tenant reads only its own jobs; the platform support reads any; unknown job is not found; wrong roles, bad id and bad query are refused', async () => {
    const s = build();
    s.jobs.jobs = [job(T2.tenantId)];
    expect(await code(s.service.listLogs(T1, { job_id: J }, {}))).toBe('JOB_NOT_FOUND');
    expect(await code(s.service.listLogs(ADMIN, { job_id: J }, {}))).toBe('OK');
    expect(await code(s.service.listLogs(T2, { job_id: '00000000-0000-4000-8100-0000000000ff' }, {}))).toBe('JOB_NOT_FOUND');
    expect(await code(s.service.listLogs(OTHER, { job_id: J }, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.listLogs(T2, { job_id: 'x' }, {}))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.listLogs(T2, { job_id: J }, { limit: 0 }))).toBe('VALIDATION_FAILED');
    expect(s.rows.at(-1)).toMatchObject({ action: 'job.refused', result: 'refused', detail: { code: 'VALIDATION_FAILED', fields: ['limit'] } });
  });
  it('a line that cannot be written never stops the work being logged', async () => {
    const s = build();
    s.logs.add = async () => { throw new Error('DB_DOWN'); };
    await expect(s.service.record({ jobId: J, tenantId: T1.tenantId, event: 'job.queued', result: 'info' })).resolves.toBeUndefined();
  });
});

describe('keeping time (FR-142.4)', () => {
  it('removes the lines past the default 90 days, keeps newer ones and other tenants, and audits how many', async () => {
    const s = build();
    s.jobs.jobs = [job(T1.tenantId)];
    s.setNow(new Date('2026-08-01T00:00:00Z'));
    await s.service.record({ jobId: J, tenantId: T1.tenantId, event: 'job.queued', result: 'info' });
    await s.service.record({ jobId: J, tenantId: T2.tenantId, event: 'job.queued', result: 'info' });
    s.setNow(new Date('2026-12-14T00:00:00Z'));
    await s.service.record({ jobId: J, tenantId: T1.tenantId, event: 'job.cancelled', result: 'info' });
    expect(await s.service.purgeExpired(T1.tenantId)).toBe(1);
    expect(s.logs.lines.map((l) => [l.tenantId, l.event])).toEqual([[T2.tenantId, 'job.queued'], [T1.tenantId, 'job.cancelled']]);
    expect(s.rows.at(-1)).toMatchObject({ action: 'job_logs.purged', actorId: 'system', tenantId: T1.tenantId, detail: { removed: 1, keep_days: 90 } });
    expect(await s.service.purgeExpired(T1.tenantId)).toBe(0);
  });
  it('uses the keeping time of the tenant when it has one', async () => {
    const s = build({ days: 7 });
    s.setNow(new Date('2026-12-01T00:00:00Z'));
    await s.service.record({ jobId: J, tenantId: T1.tenantId, event: 'job.queued', result: 'info' });
    s.setNow(new Date('2026-12-10T00:00:00Z'));
    expect(await s.service.purgeExpired(T1.tenantId)).toBe(1);
  });
});

describe('the job services write their lines (FR-142.1)', () => {
  it('a failed try, the final failure, a rerun and a cancel each leave a line', async () => {
    const s = build();
    s.jobs.jobs = [job(T1.tenantId)];
    const retry = new ErrorHandlingRetryService(new InMemoryJobRetry(s.jobs), { overrides: async () => ({ ocr: 1 }) }, { enqueue: async () => undefined }, { raise: async () => undefined }, { statusOf: async () => 'active' }, new RequestValidator(), { write: async () => undefined }, idem, s.service);
    await retry.recordStepFailure({ jobId: J, position: 1, errorCode: 'STEP_TIMEOUT' });
    await retry.recordStepFailure({ jobId: J, position: 1, errorCode: 'STEP_TIMEOUT' });
    await retry.rerunJob(T1, { job_id: J });
    const sched = new PrioritySchedulingService(new InMemoryJobScheduling(s.jobs), new RequestValidator(), { write: async () => undefined }, idem, () => new Date(), s.service);
    await sched.cancelJob(T1, { job_id: J });
    expect(s.logs.lines.map((l) => [l.event, l.result, l.step, l.errorCode, l.attempt])).toEqual([
      ['step.retry_scheduled', 'retry', 'ocr', 'STEP_TIMEOUT', 1], ['step.failed', 'failed', 'ocr', 'STEP_TIMEOUT', 2], ['job.failed', 'failed', undefined, 'STEP_TIMEOUT', undefined], ['job.rerun', 'info', 'ocr', undefined, undefined], ['job.cancelled', 'info', undefined, undefined, undefined],
    ]);
  });
});
