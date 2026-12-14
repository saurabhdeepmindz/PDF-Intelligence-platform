/**
 * @file    database.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The database side of the golden set records. In plain words: the only code that touches PostgreSQL for golden sets and runs.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/evaluation-quality-benchmarks/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-011
 * @ac       AC-AIG-17, AC-AIG-18, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @subtask  ST-AIG01-011-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { GoldenItem, ItemResult } from '../../evaluation-rules';
import type { EvalTx, EvaluationQualityBenchmarksRepository, GoldenSetPage, GoldenSetRecord, GoldenSetToCreate, LastRun, RunOutcome, RunRecord, RunState, RunToCreate } from './contract';

interface Handle extends EvalTx { client: Prisma.TransactionClient }
type SetRow = Awaited<ReturnType<PrismaClient['goldenSet']['findUniqueOrThrow']>>;
type RunRow = Awaited<ReturnType<PrismaClient['goldenRun']['findUniqueOrThrow']>>;

/**
 * PrismaEvaluationQualityBenchmarksRepository
 * In plain words: golden sets belong to the platform or one tenant; a finished run and the summary on its set are saved together.
 *
 * @story    US-AIG01-011
 * @subtask  ST-AIG01-011-BE-03
 */
export class PrismaEvaluationQualityBenchmarksRepository implements EvaluationQualityBenchmarksRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: EvalTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'eval-tx', client } as Handle));
  }

  private on(tx?: EvalTx): Prisma.TransactionClient | PrismaClient { return tx ? (tx as Handle).client : this.db; }

  async findSet(id: string, tx?: EvalTx): Promise<GoldenSetRecord | undefined> {
    const row = await this.on(tx).goldenSet.findUnique({ where: { id } });
    return row ? this.toSet(row) : undefined;
  }

  async nameTaken(scopeKey: string, name: string, tx?: EvalTx): Promise<boolean> {
    return (await this.on(tx).goldenSet.count({ where: { scopeKey, name: { equals: name, mode: 'insensitive' } } })) > 0;
  }

  countSets(scopeKey: string, tx?: EvalTx): Promise<number> { return this.on(tx).goldenSet.count({ where: { scopeKey } }); }

  async listSets(o: { scopeKey: string; limit: number; cursor?: string }): Promise<GoldenSetPage> {
    const after = o.cursor ? Buffer.from(o.cursor, 'base64url').toString('utf8') : undefined;
    const rows = await this.db.goldenSet.findMany({ where: { scopeKey: o.scopeKey, ...(after ? { id: { gt: after } } : {}) }, orderBy: { id: 'asc' }, take: o.limit + 1 });
    const items = rows.slice(0, o.limit).map((r) => this.toSet(r));
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async createSet(tx: EvalTx, i: GoldenSetToCreate): Promise<GoldenSetRecord> {
    try {
      const row = await (tx as Handle).client.goldenSet.create({ data: { scopeKey: i.scopeKey, tenantId: i.tenantId ?? null, name: i.name, documentType: i.documentType, items: i.items as unknown as Prisma.InputJsonValue, createdBy: i.actorId } });
      return this.toSet(row);
    } catch (e) {
      if ((e as { code?: string }).code === 'P2002') throw new Error('GOLDEN_NAME_TAKEN');
      throw e;
    }
  }

  async findRun(id: string, tx?: EvalTx): Promise<RunRecord | undefined> {
    const row = await this.on(tx).goldenRun.findUnique({ where: { id } });
    return row ? this.toRun(row) : undefined;
  }

  async openRun(goldenSetId: string, tx?: EvalTx): Promise<RunRecord | undefined> {
    const row = await this.on(tx).goldenRun.findFirst({ where: { goldenSetId, state: 'queued' }, orderBy: { createdAt: 'desc' } });
    return row ? this.toRun(row) : undefined;
  }

  async lastCompletedRun(goldenSetId: string, tx?: EvalTx): Promise<RunRecord | undefined> {
    const row = await this.on(tx).goldenRun.findFirst({ where: { goldenSetId, state: 'completed' }, orderBy: { completedAt: 'desc' } });
    return row ? this.toRun(row) : undefined;
  }

  async createRun(tx: EvalTx, i: RunToCreate): Promise<RunRecord> {
    const row = await (tx as Handle).client.goldenRun.create({ data: { goldenSetId: i.goldenSetId, scopeKey: i.scopeKey, promptId: i.promptId ?? null, providerId: i.providerId ?? null, model: i.model ?? null, state: 'queued', requestedBy: i.requestedBy } });
    return this.toRun(row);
  }

  async completeRun(tx: EvalTx, id: string, o: RunOutcome): Promise<RunRecord> {
    const client = (tx as Handle).client;
    const row = await client.goldenRun.update({ where: { id }, data: { state: 'completed', accuracyPermille: o.accuracyPermille, worseCount: o.worseCount, results: o.results as unknown as Prisma.InputJsonValue, comparedTo: o.comparedTo ?? null, completedAt: o.completedAt } });
    const last: LastRun = { runId: id, accuracyPermille: o.accuracyPermille, worseCount: o.worseCount, completedAt: o.completedAt.toISOString() };
    await client.goldenSet.update({ where: { id: row.goldenSetId }, data: { lastRun: last as unknown as Prisma.InputJsonValue } });
    return this.toRun(row);
  }

  async failRun(tx: EvalTx, id: string): Promise<RunRecord> {
    return this.toRun(await (tx as Handle).client.goldenRun.update({ where: { id }, data: { state: 'failed', completedAt: new Date() } }));
  }

  private toSet(r: SetRow): GoldenSetRecord {
    return { id: r.id, scopeKey: r.scopeKey, tenantId: r.tenantId ?? undefined, name: r.name, documentType: r.documentType, items: r.items as unknown as GoldenItem[], lastRun: (r.lastRun as unknown as LastRun | null) ?? undefined, createdAt: r.createdAt };
  }

  private toRun(r: RunRow): RunRecord {
    return { id: r.id, goldenSetId: r.goldenSetId, scopeKey: r.scopeKey, promptId: r.promptId ?? undefined, providerId: r.providerId ?? undefined, model: r.model ?? undefined, state: r.state as RunState, accuracyPermille: r.accuracyPermille ?? undefined, worseCount: r.worseCount ?? undefined, results: (r.results as unknown as ItemResult[] | null) ?? undefined, comparedTo: r.comparedTo ?? undefined, requestedBy: r.requestedBy, createdAt: r.createdAt, completedAt: r.completedAt ?? undefined };
  }
}
