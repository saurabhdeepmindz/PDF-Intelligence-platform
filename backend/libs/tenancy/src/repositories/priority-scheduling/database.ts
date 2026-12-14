/**
 * @file    database.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The database side of the scheduling records. In plain words: the only code that cancels jobs and lists the jobs that may start.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/priority-scheduling/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-009
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-05
 * @subtask  ST-PIP01-009-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import { PrismaAsynchronousJobProcessingRepository } from '../asynchronous-job-processing';
import type { JobDetail } from '../asynchronous-job-processing';
import type { PrioritySchedulingRepository } from './contract';

/**
 * PrismaPrioritySchedulingRepository
 * In plain words: a job is cancelled together with its open steps or not at all; a job that has finished is never touched.
 *
 * @story    US-PIP01-009
 * @subtask  ST-PIP01-009-BE-03
 */
export class PrismaPrioritySchedulingRepository implements PrioritySchedulingRepository {
  private readonly reader: PrismaAsynchronousJobProcessingRepository;
  constructor(private readonly db: PrismaClient) { this.reader = new PrismaAsynchronousJobProcessingRepository(db); }

  find(id: string): Promise<JobDetail | undefined> { return this.reader.find(id); }

  async cancel(id: string): Promise<JobDetail | undefined> {
    const done = await this.db.$transaction(async (tx) => {
      const now = new Date();
      const moved = await tx.job.updateMany({ where: { id, state: { in: ['queued', 'running'] } }, data: { state: 'cancelled', finishedAt: now } });
      if (moved.count === 0) return false;
      await tx.jobStep.updateMany({ where: { jobId: id, state: { in: ['queued', 'running'] } }, data: { state: 'cancelled', finishedAt: now } });
      return true;
    });
    return done ? this.reader.find(id) : undefined;
  }

  async ready(now: Date, max: number): Promise<JobDetail[]> {
    const rows = await this.db.job.findMany({ where: { state: 'queued', OR: [{ runAfter: null }, { runAfter: { lte: now } }] }, select: { id: true }, orderBy: { createdAt: 'asc' }, take: max });
    const found = await Promise.all(rows.map((r) => this.reader.find(r.id)));
    return found.filter((j): j is JobDetail => j !== undefined);
  }
}
