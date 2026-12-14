/**
 * @file    in-memory-jobs.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * A stand-in of the job records for tests and test mode. In plain words: the same reading behaviour as the database repository over a list that a test fills.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-007
 * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01, AC-SEC-PADM-14-02, AC-SEC-PADM-14-03, AC-SEC-TADM-14-01, AC-SEC-TADM-14-02, AC-SEC-TADM-14-03
 * @contract API-JOB-01, API-JOB-02
 * @subtask  ST-PIP01-007-BE-03
 */


import type { AsynchronousJobProcessingRepository, JobDetail, JobFilter, JobPage } from '../repositories/asynchronous-job-processing';

export class InMemoryJobs implements AsynchronousJobProcessingRepository {
  jobs: JobDetail[] = [];
  async list(o: { filter: JobFilter; limit: number; cursor?: string }): Promise<JobPage> {
    const f = o.filter;
    const all = this.jobs.filter((j) => (!f.tenantId || j.tenantId === f.tenantId) && (!f.state || j.state === f.state) && (!f.pipelineId || j.pipelineId === f.pipelineId) && (!f.documentId || j.documentId === f.documentId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id.localeCompare(a.id));
    const start = o.cursor ? all.findIndex((j) => j.id === Buffer.from(o.cursor as string, 'base64url').toString('utf8')) + 1 : 0;
    const items = all.slice(start, start + o.limit);
    return { items, nextCursor: start + o.limit < all.length ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async find(id: string): Promise<JobDetail | undefined> { return this.jobs.find((j) => j.id === id); }
}
