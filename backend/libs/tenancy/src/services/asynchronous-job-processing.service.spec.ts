/**
 * @file    asynchronous-job-processing.service.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the job service. In plain words: a tenant reads only its own jobs, a platform administrator reads all, the answer carries progress, retries and time limits, and every refusal is audited without values.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-007
 * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01, AC-SEC-PADM-14-02, AC-SEC-PADM-14-03, AC-SEC-TADM-14-01, AC-SEC-TADM-14-02, AC-SEC-TADM-14-03
 * @contract API-JOB-01, API-JOB-02
 * @tc       TC-PIP01-007-J01
 * @subtask  ST-PIP01-007-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryJobs } from '../testing/in-memory-jobs';
import type { JobDetail } from '../repositories/asynchronous-job-processing';
import { AsynchronousJobProcessingService } from './asynchronous-job-processing.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: '00000000-0000-4000-8000-000000000002', role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const jid = (n: number) => `00000000-0000-4000-8100-0000000000${String(n).padStart(2, '0')}`;
const P = '00000000-0000-4000-8100-000000000002';
const job = (n: number, tenantId: string, over: Partial<JobDetail> = {}): JobDetail => ({
  id: jid(n), tenantId, pipelineId: P, pipelineName: 'scanned', pipelineVersion: 1, documentId: jid(90 + n), state: 'queued', createdAt: new Date(2026, 11, 14, 10, n),
  steps: [{ position: 0, step: 'validate', state: 'queued', attempts: 0 }, { position: 1, step: 'ocr', state: 'queued', attempts: 0 }], ...over,
});

function build(overrides: Record<string, number> = {}) {
  const repo = new InMemoryJobs();
  const rows: Record<string, unknown>[] = [];
  const service = new AsynchronousJobProcessingService(repo, { overrides: async () => overrides }, new RequestValidator(), { write: async (e: unknown) => { rows.push(e as Record<string, unknown>); } });
  return { service, repo, rows };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('AsynchronousJobProcessingService list (FR-137, API-JOB-01)', () => {
  it('shows a tenant only its own jobs, newest first, and a platform administrator all of them', async () => {
    const s = build();
    s.repo.jobs = [job(1, T1.tenantId), job(2, T2.tenantId), job(3, T1.tenantId)];
    expect((await s.service.listJobs(T1, {})).items.map((j) => j.id)).toEqual([jid(3), jid(1)]);
    expect((await s.service.listJobs(ADMIN, {})).items.map((j) => j.id)).toEqual([jid(3), jid(2), jid(1)]);
    expect((await s.service.listJobs(ADMIN, { tenant_id: T2.tenantId })).items.map((j) => j.id)).toEqual([jid(2)]);
  });
  it('a tenant cannot ask for another tenant: the field is refused and audited by name', async () => {
    const s = build();
    expect(await code(s.service.listJobs(T1, { tenant_id: T2.tenantId }))).toBe('VALIDATION_FAILED');
    expect(s.rows.at(-1)).toMatchObject({ action: 'job.refused', result: 'refused', detail: { code: 'VALIDATION_FAILED', fields: ['tenant_id'] } });
    expect(JSON.stringify(s.rows)).not.toContain(T2.tenantId);
  });
  it('filters by state, pipeline and document, and pages with a cursor', async () => {
    const s = build();
    s.repo.jobs = [job(1, T1.tenantId, { state: 'failed' }), job(2, T1.tenantId), job(3, T1.tenantId)];
    expect((await s.service.listJobs(T1, { state: 'failed' })).items.map((j) => j.id)).toEqual([jid(1)]);
    expect((await s.service.listJobs(T1, { document_id: jid(92) })).items.map((j) => j.id)).toEqual([jid(2)]);
    expect((await s.service.listJobs(T1, { pipeline_id: jid(77) })).items).toEqual([]);
    const a = await s.service.listJobs(T1, { limit: 2 });
    const b = await s.service.listJobs(T1, { limit: 2, cursor: a.nextCursor });
    expect([...a.items, ...b.items].map((j) => j.id)).toEqual([jid(3), jid(2), jid(1)]);
    expect(b.nextCursor).toBeUndefined();
  });
  it('refuses an unknown role', async () => {
    expect(await code(build().service.listJobs(OTHER, {}))).toBe('FORBIDDEN');
  });
});

describe('AsynchronousJobProcessingService get (API-JOB-02)', () => {
  it('shows progress, retries used and the time limit of every step', async () => {
    const s = build({ ocr: 30 });
    s.repo.jobs = [job(1, T1.tenantId, { state: 'running', steps: [{ position: 0, step: 'validate', state: 'succeeded', attempts: 1 }, { position: 1, step: 'ocr', state: 'running', attempts: 3 }, { position: 2, step: 'extract', state: 'queued', attempts: 0 }] })];
    const v = await s.service.getJob(T1, { job_id: jid(1) });
    expect(v).toMatchObject({ progress: 33, retriesUsed: 2, pipelineName: 'scanned', resumeFromStep: undefined });
    expect(v.steps.map((x) => x.timeLimitSeconds)).toEqual([60, 30, 600]);
  });
  it('says where a failed job would continue', async () => {
    const s = build();
    s.repo.jobs = [job(1, T1.tenantId, { state: 'failed', steps: [{ position: 0, step: 'validate', state: 'succeeded', attempts: 1 }, { position: 1, step: 'ocr', state: 'failed', attempts: 2, errorCode: 'STEP_TIMEOUT' }] })];
    expect(await s.service.getJob(T1, { job_id: jid(1) })).toMatchObject({ resumeFromStep: 'ocr', progress: 50 });
  });
  it('another tenant job and an unknown job are both "not found" and audited; the platform administrator reads any', async () => {
    const s = build();
    s.repo.jobs = [job(1, T2.tenantId)];
    expect(await code(s.service.getJob(T1, { job_id: jid(1) }))).toBe('JOB_NOT_FOUND');
    expect(await code(s.service.getJob(T1, { job_id: jid(2) }))).toBe('JOB_NOT_FOUND');
    expect(s.rows.at(-1)).toMatchObject({ action: 'job.refused', detail: { code: 'JOB_NOT_FOUND', job_id: jid(2) } });
    expect((await s.service.getJob(ADMIN, { job_id: jid(1) })).tenantId).toBe(T2.tenantId);
  });
  it('refuses a malformed id', async () => {
    expect(await code(build().service.getJob(T1, { job_id: 'x' }))).toBe('VALIDATION_FAILED');
  });
});
