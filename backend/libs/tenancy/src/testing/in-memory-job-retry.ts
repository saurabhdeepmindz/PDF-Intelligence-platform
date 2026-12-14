/**
 * @file    in-memory-job-retry.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * A stand-in of the retry records for tests. In plain words: the same behaviour as the database repository over the jobs of the in-memory job list.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-008
 * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-03
 * @subtask  ST-PIP01-008-BE-03
 */


import type { JobDetail } from '../repositories/asynchronous-job-processing';
import type { ErrorHandlingRetryRepository } from '../repositories/error-handling-retry';
import type { InMemoryJobs } from './in-memory-jobs';

const DONE = new Set(['succeeded', 'skipped']);
export class InMemoryJobRetry implements ErrorHandlingRetryRepository {
  constructor(private readonly jobs: InMemoryJobs) {}
  find(id: string): Promise<JobDetail | undefined> { return this.jobs.find(id); }
  async resetForRerun(id: string): Promise<JobDetail | undefined> {
    const j = this.jobs.jobs.find((x) => x.id === id);
    if (!j || j.state !== 'failed') return undefined;
    j.state = 'queued'; j.finishedAt = undefined;
    for (const s of j.steps) if (!DONE.has(s.state)) { s.state = 'queued'; s.attempts = 0; s.errorCode = undefined; s.startedAt = undefined; s.finishedAt = undefined; }
    return j;
  }
  async bumpAttempt(o: { jobId: string; position: number; errorCode: string }): Promise<number | undefined> {
    const s = this.jobs.jobs.find((x) => x.id === o.jobId)?.steps.find((x) => x.position === o.position);
    if (!s) return undefined;
    s.attempts += 1; s.errorCode = o.errorCode;
    return s.attempts;
  }
  async settle(o: { jobId: string; position: number; outcome: 'retry' | 'failed' }): Promise<void> {
    const j = this.jobs.jobs.find((x) => x.id === o.jobId);
    const s = j?.steps.find((x) => x.position === o.position);
    if (!j || !s) return;
    if (o.outcome === 'retry') { s.state = 'queued'; return; }
    s.state = 'failed'; s.finishedAt = new Date(); j.state = 'failed'; j.finishedAt = s.finishedAt;
  }
}
