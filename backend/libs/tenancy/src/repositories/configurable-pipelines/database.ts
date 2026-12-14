/**
 * @file    database.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The database side of the tenant pipelines. In plain words: the only code that makes and changes tenant pipelines in PostgreSQL.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/configurable-pipelines/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-006
 * @ac       AC-PIP-04, AC-PIP-05, AC-PIP-06, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-04, API-PIP-03
 * @subtask  ST-PIP01-006-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { StepSetting } from '../../pipeline-rules';
import type { PipelineRecord } from '../predefined-pipelines';
import type { ConfigurablePipelinesRepository, ConfigurableTx, PipelineChange, PipelineToCreate } from './contract';

interface Handle extends ConfigurableTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['pipeline']['findUniqueOrThrow']>>;

/**
 * PrismaConfigurablePipelinesRepository
 * In plain words: a copy belongs to its tenant; a change succeeds only if the pipeline is still at the version the caller read.
 *
 * @story    US-PIP01-006
 * @subtask  ST-PIP01-006-BE-03
 */
export class PrismaConfigurablePipelinesRepository implements ConfigurablePipelinesRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: ConfigurableTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'configurable-tx', client } as Handle));
  }

  private on(tx?: ConfigurableTx): Prisma.TransactionClient | PrismaClient { return tx ? (tx as Handle).client : this.db; }

  async find(id: string, tx?: ConfigurableTx): Promise<PipelineRecord | undefined> {
    const row = await this.on(tx).pipeline.findUnique({ where: { id } });
    return row ? this.toRecord(row) : undefined;
  }

  async nameTaken(scopeKey: string, name: string, exceptId?: string, tx?: ConfigurableTx): Promise<boolean> {
    return (await this.on(tx).pipeline.count({ where: { scopeKey, name: { equals: name, mode: 'insensitive' }, ...(exceptId ? { id: { not: exceptId } } : {}) } })) > 0;
  }

  countOwn(scopeKey: string, tx?: ConfigurableTx): Promise<number> { return this.on(tx).pipeline.count({ where: { scopeKey } }); }

  async create(tx: ConfigurableTx, i: PipelineToCreate): Promise<PipelineRecord> {
    const row = await (tx as Handle).client.pipeline.create({ data: { scopeKey: i.tenantId, tenantId: i.tenantId, name: i.name, description: i.description, steps: i.steps as unknown as Prisma.InputJsonValue, copyOf: i.copyOf ?? null, createdBy: i.actorId, updatedBy: i.actorId } });
    return this.toRecord(row);
  }

  async update(tx: ConfigurableTx, id: string, expectedVersion: number, c: PipelineChange): Promise<PipelineRecord | undefined> {
    const client = (tx as Handle).client;
    const hit = await client.pipeline.updateMany({
      where: { id, version: expectedVersion, predefined: false },
      data: { ...(c.name !== undefined ? { name: c.name } : {}), ...(c.description !== undefined ? { description: c.description } : {}), ...(c.steps !== undefined ? { steps: c.steps as unknown as Prisma.InputJsonValue } : {}), version: c.version, updatedBy: c.actorId, updatedAt: new Date() },
    });
    return hit.count === 0 ? undefined : this.toRecord(await client.pipeline.findUniqueOrThrow({ where: { id } }));
  }

  private toRecord(r: Row): PipelineRecord {
    return { id: r.id, scopeKey: r.scopeKey, name: r.name, description: r.description, steps: r.steps as unknown as StepSetting[], predefined: r.predefined, version: r.version, copyOf: r.copyOf ?? undefined, updatedAt: r.updatedAt };
  }
}
