/**
 * @file    database.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The database side of the price and call records. In plain words: the only code that touches PostgreSQL for prices and AI calls.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/token-cost-tracking/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-009
 * @ac       AC-AIG-12, AC-AIG-13, AC-SEC-PADM-12-01, AC-SEC-PADM-12-02, AC-SEC-PADM-12-03, AC-SEC-PADM-12-04
 * @contract API-AIG-11
 * @subtask  ST-AIG01-009-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { CallPage, CallRecord, CallToSave, CostFilter, CostGroup, CostTotals, PriceRecord, PriceToAdd, TokenCostTrackingRepository } from './contract';

type CallRow = Awaited<ReturnType<PrismaClient['aiCall']['findUniqueOrThrow']>>;
type PriceRow = Awaited<ReturnType<PrismaClient['priceTable']['findUniqueOrThrow']>>;
const BY = { tenant: 'tenantId', feature: 'feature', document: 'documentId' } as const;

/**
 * PrismaTokenCostTrackingRepository
 * In plain words: prices keep their history; a call is saved once per tenant and request; figures are summed in the database.
 *
 * @story    US-AIG01-009
 * @subtask  ST-AIG01-009-BE-03
 */
export class PrismaTokenCostTrackingRepository implements TokenCostTrackingRepository {
  constructor(private readonly db: PrismaClient) {}

  async findPrice(providerId: string, model: string, at: Date): Promise<PriceRecord | undefined> {
    const row = await this.db.priceTable.findFirst({ where: { providerId, model, validFrom: { lte: at } }, orderBy: { validFrom: 'desc' } });
    return row ? this.toPrice(row) : undefined;
  }

  async addPrice(i: PriceToAdd): Promise<PriceRecord> {
    try {
      return this.toPrice(await this.db.priceTable.create({ data: { providerId: i.providerId, model: i.model, inputPriceMicro: BigInt(i.inputPriceMicro), outputPriceMicro: BigInt(i.outputPriceMicro), validFrom: i.validFrom, createdBy: i.actorId } }));
    } catch (e) {
      if ((e as { code?: string }).code === 'P2002') throw new Error('PRICE_EXISTS');
      throw e;
    }
  }

  async saveCall(i: CallToSave): Promise<{ record: CallRecord; created: boolean }> {
    const data = { tenantId: i.tenantId, requestId: i.requestId, documentId: i.documentId ?? null, feature: i.feature, task: i.task, providerId: i.providerId, model: i.model, promptId: i.promptId ?? null, promptVersion: i.promptVersion ?? null, inputTokens: i.inputTokens, outputTokens: i.outputTokens, costMicro: BigInt(i.costMicro), priced: i.priced, cached: i.cached, occurredAt: i.occurredAt };
    const made = await this.db.aiCall.createMany({ data: [data], skipDuplicates: true });
    const row = await this.db.aiCall.findUniqueOrThrow({ where: { tenantId_requestId: { tenantId: i.tenantId, requestId: i.requestId } } });
    return { record: this.toCall(row), created: made.count === 1 };
  }

  async totals(filter: CostFilter): Promise<CostTotals> {
    const where = this.where(filter);
    const [sum, cached, unpriced] = await Promise.all([
      this.db.aiCall.aggregate({ where, _sum: { inputTokens: true, outputTokens: true, costMicro: true }, _count: { _all: true } }),
      this.db.aiCall.count({ where: { ...where, cached: true } }),
      this.db.aiCall.count({ where: { ...where, priced: false } }),
    ]);
    return { calls: sum._count._all, inputTokens: sum._sum.inputTokens ?? 0, outputTokens: sum._sum.outputTokens ?? 0, costMicro: Number(sum._sum.costMicro ?? 0n), cachedCalls: cached, unpricedCalls: unpriced };
  }

  async groups(filter: CostFilter, by: 'tenant' | 'feature' | 'document', limit: number): Promise<CostGroup[]> {
    const where = this.where(filter);
    const field = BY[by];
    const run = (extra: Prisma.AiCallWhereInput) => this.db.aiCall.groupBy({ by: [field], where: { ...where, ...extra }, _sum: { inputTokens: true, outputTokens: true, costMicro: true }, _count: { _all: true } });
    const [all, cached, unpriced] = await Promise.all([run({}), run({ cached: true }), run({ priced: false })]);
    const key = (r: Record<string, unknown>): string => String(r[field] ?? 'none');
    const countOf = (rows: typeof cached) => new Map(rows.map((r) => [key(r), r._count._all]));
    const c = countOf(cached);
    const u = countOf(unpriced);
    return all
      .map((r) => ({ key: key(r), calls: r._count._all, inputTokens: r._sum.inputTokens ?? 0, outputTokens: r._sum.outputTokens ?? 0, costMicro: Number(r._sum.costMicro ?? 0n), cachedCalls: c.get(key(r)) ?? 0, unpricedCalls: u.get(key(r)) ?? 0 }))
      .sort((a, b) => b.costMicro - a.costMicro || a.key.localeCompare(b.key))
      .slice(0, limit);
  }

  async listCalls(filter: CostFilter, page: { limit: number; cursor?: string }): Promise<CallPage> {
    const after = page.cursor ? Buffer.from(page.cursor, 'base64url').toString('utf8') : undefined;
    const rows = await this.db.aiCall.findMany({ where: { AND: [this.where(filter), after ? { id: { gt: after } } : {}] }, orderBy: { id: 'asc' }, take: page.limit + 1 });
    const items = rows.slice(0, page.limit).map((r) => this.toCall(r));
    return { items, nextCursor: rows.length > page.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  private where(f: CostFilter): Prisma.AiCallWhereInput {
    return {
      ...(f.tenantId ? { tenantId: f.tenantId } : {}), ...(f.feature ? { feature: f.feature } : {}), ...(f.documentId ? { documentId: f.documentId } : {}),
      ...(f.from || f.toExclusive ? { occurredAt: { ...(f.from ? { gte: f.from } : {}), ...(f.toExclusive ? { lt: f.toExclusive } : {}) } } : {}),
    };
  }

  private toPrice(r: PriceRow): PriceRecord {
    return { id: r.id, providerId: r.providerId, model: r.model, inputPriceMicro: Number(r.inputPriceMicro), outputPriceMicro: Number(r.outputPriceMicro), currency: r.currency, validFrom: r.validFrom };
  }

  private toCall(r: CallRow): CallRecord {
    return { id: r.id, currency: r.currency, tenantId: r.tenantId, requestId: r.requestId, documentId: r.documentId ?? undefined, feature: r.feature, task: r.task, providerId: r.providerId, model: r.model, promptId: r.promptId ?? undefined, promptVersion: r.promptVersion ?? undefined, inputTokens: r.inputTokens, outputTokens: r.outputTokens, costMicro: Number(r.costMicro), priced: r.priced, cached: r.cached, occurredAt: r.occurredAt };
  }
}
