/**
 * @file    database.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The database side of the job records. In plain words: the only code that reads jobs and their steps from PostgreSQL.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/asynchronous-job-processing/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-007
 * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01, AC-SEC-PADM-14-02, AC-SEC-PADM-14-03, AC-SEC-TADM-14-01, AC-SEC-TADM-14-02, AC-SEC-TADM-14-03
 * @contract API-JOB-01, API-JOB-02
 * @subtask  ST-PIP01-007-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { AsynchronousJobProcessingRepository, JobDetail, JobFilter, JobPage } from './contract';

const INCLUDE = { steps: { orderBy: { position: 'asc' as const } }, pipeline: { select: { name: true } } };
type Row = Prisma.JobGetPayload<{ include: typeof INCLUDE }>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * PrismaAsynchronousJobProcessingRepository
 * In plain words: reads jobs newest first, one tenant or all, with their steps; it never changes a job.
 *
 * @story    US-PIP01-007
 * @subtask  ST-PIP01-007-BE-03
 */
export class PrismaAsynchronousJobProcessingRepository implements AsynchronousJobProcessingRepository {
  constructor(private readonly db: PrismaClient) {}

  async list(o: { filter: JobFilter; limit: number; cursor?: string }): Promise<JobPage> {
    let after: string | undefined;
    if (o.cursor) { after = Buffer.from(o.cursor, 'base64url').toString('utf8'); if (!UUID.test(after)) throw new Error('CURSOR_INVALID'); }
    const f = o.filter;
    const rows = await this.db.job.findMany({
      where: { ...(f.tenantId ? { tenantId: f.tenantId } : {}), ...(f.state ? { state: f.state } : {}), ...(f.pipelineId ? { pipelineId: f.pipelineId } : {}), ...(f.documentId ? { documentId: f.documentId } : {}) },
      include: INCLUDE, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: o.limit + 1, ...(after ? { cursor: { id: after }, skip: 1 } : {}),
    });
    const items = rows.slice(0, o.limit).map((r) => this.toDetail(r));
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async find(id: string): Promise<JobDetail | undefined> {
    const row = await this.db.job.findUnique({ where: { id }, include: INCLUDE });
    return row ? this.toDetail(row) : undefined;
  }

  private toDetail(r: Row): JobDetail {
    return {
      id: r.id, tenantId: r.tenantId, pipelineId: r.pipelineId, pipelineName: r.pipeline.name, pipelineVersion: r.pipelineVersion, documentId: r.documentId, state: r.state, priority: r.priority, runAfter: r.runAfter ?? undefined,
      steps: r.steps.map((s) => ({ position: s.position, step: s.step, state: s.state, attempts: s.attempts, errorCode: s.errorCode ?? undefined, startedAt: s.startedAt ?? undefined, finishedAt: s.finishedAt ?? undefined })),
      createdAt: r.createdAt, startedAt: r.startedAt ?? undefined, finishedAt: r.finishedAt ?? undefined,
    };
  }
}
