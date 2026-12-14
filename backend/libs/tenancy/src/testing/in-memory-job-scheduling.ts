/**
 * @file    in-memory-job-scheduling.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * A stand-in of the scheduling records for tests. In plain words: the same behaviour as the database repository over the in-memory job list.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-009
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-05
 * @subtask  ST-PIP01-009-BE-03
 */


import type { JobDetail } from '../repositories/asynchronous-job-processing';
import type { PrioritySchedulingRepository } from '../repositories/priority-scheduling';
import type { InMemoryJobs } from './in-memory-jobs';

export class InMemoryJobScheduling implements PrioritySchedulingRepository {
  constructor(private readonly jobs: InMemoryJobs) {}
  find(id: string): Promise<JobDetail | undefined> { return this.jobs.find(id); }
  async cancel(id: string): Promise<JobDetail | undefined> {
    const j = this.jobs.jobs.find((x) => x.id === id);
    if (!j || (j.state !== 'queued' && j.state !== 'running')) return undefined;
    j.state = 'cancelled'; j.finishedAt = new Date();
    for (const s of j.steps) if (s.state === 'queued' || s.state === 'running') { s.state = 'cancelled'; s.finishedAt = j.finishedAt; }
    return j;
  }
  async ready(now: Date, max: number): Promise<JobDetail[]> {
    return this.jobs.jobs.filter((j) => j.state === 'queued' && (!j.runAfter || j.runAfter.getTime() <= now.getTime())).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).slice(0, max);
  }
}
