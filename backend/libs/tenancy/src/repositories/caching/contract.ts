/**
 * @file    contract.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The contract of the reused-result records. In plain words: what the rules may ask of the database and nothing more.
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


export interface CacheRecord { tenantId: string; cacheKey: string; task: string; result: unknown; hits: number; createdAt: Date; expiresAt: Date }
export interface CacheToSave { tenantId: string; cacheKey: string; task: string; result: unknown; expiresAt: Date }

export interface CachingRepository {
  /** The entry of this tenant and key, expired or not; the policy decides whether it may be used. */
  find(tenantId: string, cacheKey: string): Promise<CacheRecord | undefined>;
  /** Save an entry, replacing an earlier one of the same tenant and key (the new one restarts its life). */
  save(input: CacheToSave): Promise<CacheRecord>;
  recordHit(tenantId: string, cacheKey: string): Promise<void>;
  remove(tenantId: string, cacheKey: string): Promise<void>;
  /** Remove every entry whose life ended before `now`; returns how many. */
  removeExpired(now: Date): Promise<number>;
}
