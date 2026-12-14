/**
 * @file    database.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The database side of the pipeline and job records. In plain words: the only code that touches PostgreSQL for pipelines and jobs.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/predefined-pipelines/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-005
 * @ac       AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01, AC-SEC-PADM-13-02, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @subtask  ST-PIP01-005-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { StepCode, StepSetting } from '../../pipeline-rules';
import type { JobRecord, JobsToCreate, PipelinePage, PipelineRecord, PipelineTx, PredefinedPipelinesRepository } from './contract';

interface Handle extends PipelineTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['pipeline']['findUniqueOrThrow']>>;
type JobRow = Awaited<ReturnType<PrismaClient['job']['findUniqueOrThrow']>> & { steps: { position: number; step: string; state: string }[] };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * PrismaPredefinedPipelinesRepository
 * In plain words: ready-made pipelines belong to the platform; a tenant sees them and its own; a run makes one job with its steps for each document.
 *
 * @story    US-PIP01-005
 * @subtask  ST-PIP01-005-BE-03
 */
export class PrismaPredefinedPipelinesRepository implements PredefinedPipelinesRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: PipelineTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'pipeline-tx', client } as Handle));
  }

  async find(id: string, tx?: PipelineTx): Promise<PipelineRecord | undefined> {
    const row = await (tx ? (tx as Handle).client : this.db).pipeline.findUnique({ where: { id } });
    return row ? this.toRecord(row) : undefined;
  }

  async list(o: { tenantId?: string; limit: number; cursor?: string }): Promise<PipelinePage> {
    let after: string | undefined;
    if (o.cursor) { after = Buffer.from(o.cursor, 'base64url').toString('utf8'); if (!UUID.test(after)) throw new Error('CURSOR_INVALID'); }
    const rows = await this.db.pipeline.findMany({
      where: { OR: [{ scopeKey: 'platform' }, ...(o.tenantId ? [{ scopeKey: o.tenantId }] : [])] },
      orderBy: [{ predefined: 'desc' }, { name: 'asc' }, { id: 'asc' }], take: o.limit + 1, ...(after ? { cursor: { id: after }, skip: 1 } : {}),
    });
    const items = rows.slice(0, o.limit).map((r) => this.toRecord(r));
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async createJobs(tx: PipelineTx, i: JobsToCreate): Promise<JobRecord[]> {
    const client = (tx as Handle).client;
    const made: JobRecord[] = [];
    for (const documentId of i.documentIds) {
      const row = await client.job.create({
        data: { tenantId: i.tenantId, pipelineId: i.pipeline.id, pipelineVersion: i.pipeline.version, documentId, requestedBy: i.actorId, priority: i.priority ?? 'normal', runAfter: i.runAfter ?? null, steps: { create: i.pipeline.steps.filter((s) => s.enabled).map((s, position) => ({ position, step: s.step })) } },
        include: { steps: { orderBy: { position: 'asc' } } },
      });
      made.push(this.toJob(row));
    }
    return made;
  }

  private toRecord(r: Row): PipelineRecord {
    return { id: r.id, scopeKey: r.scopeKey, name: r.name, description: r.description, steps: r.steps as unknown as StepSetting[], predefined: r.predefined, version: r.version, copyOf: r.copyOf ?? undefined, updatedAt: r.updatedAt };
  }

  private toJob(r: JobRow): JobRecord {
    return { id: r.id, tenantId: r.tenantId, pipelineId: r.pipelineId, pipelineVersion: r.pipelineVersion, documentId: r.documentId, state: r.state, priority: r.priority, runAfter: r.runAfter ?? undefined, steps: r.steps.map((s) => ({ position: s.position, step: s.step as StepCode, state: s.state })), createdAt: r.createdAt };
  }
}
