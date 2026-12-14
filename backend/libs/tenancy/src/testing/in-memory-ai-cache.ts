/**
 * @file    in-memory-ai-cache.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * A stand-in of the reused-result records for tests. In plain words: the same behaviour as the database repository, held in memory.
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


import type { CacheRecord, CacheToSave, CachingRepository } from '../repositories/caching';

export class InMemoryAiCache implements CachingRepository {
  rows = new Map<string, CacheRecord>();
  private k = (t: string, c: string): string => `${t}|${c}`;
  async find(t: string, c: string): Promise<CacheRecord | undefined> { return this.rows.get(this.k(t, c)); }
  async save(i: CacheToSave): Promise<CacheRecord> {
    const made: CacheRecord = { tenantId: i.tenantId, cacheKey: i.cacheKey, task: i.task, result: i.result, hits: 0, createdAt: new Date(), expiresAt: i.expiresAt };
    this.rows.set(this.k(i.tenantId, i.cacheKey), made);
    return made;
  }
  async recordHit(t: string, c: string): Promise<void> { const r = this.rows.get(this.k(t, c)); if (r) r.hits += 1; }
  async remove(t: string, c: string): Promise<void> { this.rows.delete(this.k(t, c)); }
  async removeExpired(now: Date): Promise<number> {
    let n = 0;
    for (const [k, r] of this.rows) if (r.expiresAt < now) { this.rows.delete(k); n += 1; }
    return n;
  }
}
