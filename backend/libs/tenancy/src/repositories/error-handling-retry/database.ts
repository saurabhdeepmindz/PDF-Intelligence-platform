/**
 * @file    database.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The database side of the retry records. In plain words: the only code that counts tries and changes the state of a failed job.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/error-handling-retry/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-008
 * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-03
 * @subtask  ST-PIP01-008-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import { PrismaAsynchronousJobProcessingRepository } from '../asynchronous-job-processing';
import type { JobDetail } from '../asynchronous-job-processing';
import type { ErrorHandlingRetryRepository } from './contract';

/**
 * PrismaErrorHandlingRetryRepository
 * In plain words: counts tries, marks a step and its job failed together, and puts a failed job back in the queue; a job that is not failed is never touched.
 *
 * @story    US-PIP01-008
 * @subtask  ST-PIP01-008-BE-03
 */
export class PrismaErrorHandlingRetryRepository implements ErrorHandlingRetryRepository {
  private readonly reader: PrismaAsynchronousJobProcessingRepository;
  constructor(private readonly db: PrismaClient) { this.reader = new PrismaAsynchronousJobProcessingRepository(db); }

  find(id: string): Promise<JobDetail | undefined> { return this.reader.find(id); }

  async resetForRerun(id: string): Promise<JobDetail | undefined> {
    const done = await this.db.$transaction(async (tx) => {
      const moved = await tx.job.updateMany({ where: { id, state: 'failed' }, data: { state: 'queued', finishedAt: null } });
      if (moved.count === 0) return false;
      await tx.jobStep.updateMany({ where: { jobId: id, state: { notIn: ['succeeded', 'skipped'] } }, data: { state: 'queued', attempts: 0, errorCode: null, startedAt: null, finishedAt: null } });
      return true;
    });
    return done ? this.reader.find(id) : undefined;
  }

  async bumpAttempt(o: { jobId: string; position: number; errorCode: string }): Promise<number | undefined> {
    const where = { jobId_position: { jobId: o.jobId, position: o.position } };
    if (!(await this.db.jobStep.findUnique({ where }))) return undefined;
    return (await this.db.jobStep.update({ where, data: { attempts: { increment: 1 }, errorCode: o.errorCode }, select: { attempts: true } })).attempts;
  }

  async settle(o: { jobId: string; position: number; outcome: 'retry' | 'failed' }): Promise<void> {
    const where = { jobId_position: { jobId: o.jobId, position: o.position } };
    if (o.outcome === 'retry') { await this.db.jobStep.update({ where, data: { state: 'queued' } }); return; }
    const now = new Date();
    await this.db.$transaction([
      this.db.jobStep.update({ where, data: { state: 'failed', finishedAt: now } }),
      this.db.job.update({ where: { id: o.jobId }, data: { state: 'failed', finishedAt: now } }),
    ]);
  }
}
