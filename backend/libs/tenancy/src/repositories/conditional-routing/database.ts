/**
 * @file    database.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The database side of the routing records. In plain words: the only code that reads and writes the routing rules of a pipeline in PostgreSQL.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/conditional-routing/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-011
 * @ac       AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-07, API-PIP-08
 * @subtask  ST-PIP01-011-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { RouteRule } from '../../routing-rules';
import type { ConditionalRoutingRepository, RoutedPipeline, RouteRecord, RouteTx } from './contract';

interface Handle extends RouteTx { client: Prisma.TransactionClient }

/**
 * PrismaConditionalRoutingRepository
 * In plain words: one row of rules per pipeline; a change is accepted only on the version the caller read, so two people never overwrite each other.
 *
 * @story    US-PIP01-011
 * @subtask  ST-PIP01-011-BE-03
 */
export class PrismaConditionalRoutingRepository implements ConditionalRoutingRepository {
  constructor(private readonly db: PrismaClient) {}

  inTransaction<T>(work: (tx: RouteTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'routing-tx', client } as Handle));
  }

  async findPipeline(id: string): Promise<RoutedPipeline | undefined> {
    const row = await this.db.pipeline.findUnique({ where: { id }, select: { id: true, scopeKey: true, predefined: true } });
    return row ?? undefined;
  }

  async get(pipelineId: string, tx?: RouteTx): Promise<RouteRecord | undefined> {
    const row = await (tx ? (tx as Handle).client : this.db).pipelineRoutingRules.findUnique({ where: { pipelineId } });
    return row ? { pipelineId, rules: row.rules as unknown as RouteRule[], version: row.version, updatedAt: row.updatedAt } : undefined;
  }

  async save(tx: RouteTx, o: { pipelineId: string; rules: RouteRule[]; expectedVersion: number; actorId: string }): Promise<RouteRecord | undefined> {
    const client = (tx as Handle).client;
    const data = { rules: o.rules as unknown as Prisma.InputJsonValue, updatedBy: o.actorId, updatedAt: new Date() };
    if (o.expectedVersion === 0) {
      if (await client.pipelineRoutingRules.findUnique({ where: { pipelineId: o.pipelineId } })) return undefined;
      await client.pipelineRoutingRules.create({ data: { pipelineId: o.pipelineId, ...data, version: 1 } });
    } else {
      const moved = await client.pipelineRoutingRules.updateMany({ where: { pipelineId: o.pipelineId, version: o.expectedVersion }, data: { ...data, version: o.expectedVersion + 1 } });
      if (moved.count === 0) return undefined;
    }
    return this.get(o.pipelineId, tx);
  }
}
