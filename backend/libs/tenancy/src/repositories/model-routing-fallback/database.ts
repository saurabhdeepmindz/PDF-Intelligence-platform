/**
 * @file    database.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The database side of the routing records. In plain words: the only code that touches PostgreSQL for routing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/model-routing-fallback/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-006
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-06, API-AIG-07
 * @subtask  ST-AIG01-006-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import { DEFAULT_TIMEOUT_SECONDS } from '../../ai-routing-rules';
import type { RoutingRule } from '../../ai-routing-rules';
import type { ModelRoutingFallbackRepository, RoutingRecord, RoutingToSave, RoutingTx } from './contract';

interface Handle extends RoutingTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['aiRouting']['findUniqueOrThrow']>>;

/**
 * PrismaModelRoutingFallbackRepository
 * In plain words: one row for the platform and one per tenant; a change touches only the fields it names.
 *
 * @story    US-AIG01-006
 * @subtask  ST-AIG01-006-BE-03
 */
export class PrismaModelRoutingFallbackRepository implements ModelRoutingFallbackRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: RoutingTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'routing-tx', client } as Handle));
  }

  async find(scopeKey: string, tx?: RoutingTx): Promise<RoutingRecord | undefined> {
    const row = await (tx ? (tx as Handle).client : this.db).aiRouting.findUnique({ where: { scopeKey } });
    return row ? this.toRecord(row) : undefined;
  }

  async save(tx: RoutingTx, i: RoutingToSave): Promise<RoutingRecord> {
    const client = (tx as Handle).client;
    const change = {
      ...(i.rules !== undefined ? { rules: i.rules as unknown as Prisma.InputJsonValue } : {}),
      ...(i.timeoutSeconds !== undefined ? { timeoutSeconds: i.timeoutSeconds } : {}),
      ...(i.forbiddenProviderIds !== undefined ? { forbiddenProviderIds: i.forbiddenProviderIds } : {}),
      updatedBy: i.actorId, updatedAt: new Date(),
    };
    const row = await client.aiRouting.upsert({
      where: { scopeKey: i.scopeKey }, update: change,
      create: { scopeKey: i.scopeKey, tenantId: i.tenantId ?? null, rules: [], timeoutSeconds: DEFAULT_TIMEOUT_SECONDS, forbiddenProviderIds: [], ...change },
    });
    return this.toRecord(row);
  }

  private toRecord(r: Row): RoutingRecord {
    return { scopeKey: r.scopeKey, rules: r.rules as unknown as RoutingRule[], timeoutSeconds: r.timeoutSeconds, forbiddenProviderIds: r.forbiddenProviderIds as string[], updatedAt: r.updatedAt, updatedBy: r.updatedBy };
  }
}
