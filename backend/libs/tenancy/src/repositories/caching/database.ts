/**
 * @file    database.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The database side of the reused-result records. In plain words: the only code that touches PostgreSQL for the cache.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-010
 * @ac       AC-AIG-14, AC-AIG-15, AC-AIG-16
 * @contract none
 * @subtask  ST-AIG01-010-BE-02
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { CacheRecord, CacheToSave, CachingRepository } from './contract';

type Row = Awaited<ReturnType<PrismaClient['aiCache']['findUniqueOrThrow']>>;

/**
 * PrismaCachingRepository
 * In plain words: every read and write names the tenant, so one tenant's entry can never be reached with another tenant's request.
 *
 * @story    US-AIG01-010
 * @subtask  ST-AIG01-010-BE-02
 */
export class PrismaCachingRepository implements CachingRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, cacheKey: string): Promise<CacheRecord | undefined> {
    const row = await this.db.aiCache.findUnique({ where: { tenantId_cacheKey: { tenantId, cacheKey } } });
    return row ? this.toRecord(row) : undefined;
  }

  async save(i: CacheToSave): Promise<CacheRecord> {
    const data = { task: i.task, result: i.result as Prisma.InputJsonValue, expiresAt: i.expiresAt, hits: 0, createdAt: new Date() };
    return this.toRecord(await this.db.aiCache.upsert({ where: { tenantId_cacheKey: { tenantId: i.tenantId, cacheKey: i.cacheKey } }, update: data, create: { tenantId: i.tenantId, cacheKey: i.cacheKey, ...data } }));
  }

  async recordHit(tenantId: string, cacheKey: string): Promise<void> {
    await this.db.aiCache.updateMany({ where: { tenantId, cacheKey }, data: { hits: { increment: 1 } } });
  }

  async remove(tenantId: string, cacheKey: string): Promise<void> {
    await this.db.aiCache.deleteMany({ where: { tenantId, cacheKey } });
  }

  async removeExpired(now: Date): Promise<number> {
    return (await this.db.aiCache.deleteMany({ where: { expiresAt: { lt: now } } })).count;
  }

  private toRecord(r: Row): CacheRecord {
    return { tenantId: r.tenantId, cacheKey: r.cacheKey, task: r.task, result: r.result, hits: r.hits, createdAt: r.createdAt, expiresAt: r.expiresAt };
  }
}
