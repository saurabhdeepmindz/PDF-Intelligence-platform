/**
 * @file    caching.policy.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The decisions of reusing AI results. In plain words: whether a stored result may be reused now, how long a new one lives, and whether a result may be stored at all. No outside calls.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/policies/caching.policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-010
 * @ac       AC-AIG-14, AC-AIG-15, AC-AIG-16
 * @contract none
 * @subtask  ST-AIG01-010-BE-02
 */


import { DEFAULT_CACHE_HOURS, MAX_CACHE_HOURS, MAX_RESULT_BYTES, expiryOf, resultSize } from '../ai-cache-rules';
import type { CacheRecord } from '../repositories/caching';

export type ReuseDecision = { reuse: true } | { reuse: false; reason: 'OFF' | 'MISSING' | 'EXPIRED' | 'OTHER_TENANT' };

/**
 * CachingPolicy
 * Decides what is allowed.
 * In plain words: a result is reused only for the same tenant, only while its life has not ended and only while the tenant has reuse switched on;
 * a tenant's period decides how long a new result lives; an empty or very large result is never stored.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-010; workflows W26, W27, W34; frd FR-173.1, FR-173.2, FR-173.3, FR-173.4; contracts none
 * @story    US-AIG01-010
 * @contract none
 * @ac       AC-AIG-14, AC-AIG-15, AC-AIG-16
 */
export class CachingPolicy {
  /** FR-173.1 to FR-173.3: may this entry answer this request now? */
  canReuse(tenantId: string, hours: number, entry: CacheRecord | undefined, now: Date): ReuseDecision {
    if (hours <= 0) return { reuse: false, reason: 'OFF' };
    if (!entry) return { reuse: false, reason: 'MISSING' };
    if (entry.tenantId !== tenantId) return { reuse: false, reason: 'OTHER_TENANT' };
    if (entry.expiresAt.getTime() <= now.getTime()) return { reuse: false, reason: 'EXPIRED' };
    return { reuse: true };
  }

  /** FR-173.3: the period of the tenant, kept inside the limits; a missing or wrong value falls back to the default, a 0 switches reuse off. */
  hoursOf(setting: unknown): number {
    return typeof setting === 'number' && Number.isInteger(setting) && setting >= 0 ? Math.min(setting, MAX_CACHE_HOURS) : DEFAULT_CACHE_HOURS;
  }

  /** The end of life of a result stored now. */
  expiresAt(now: Date, hours: number): Date { return expiryOf(now, hours); }

  /** May this result be stored? Not when reuse is off, when it is empty, or when it is larger than the limit. */
  storable(hours: number, result: unknown): boolean {
    return hours > 0 && result !== undefined && result !== null && resultSize(result) <= MAX_RESULT_BYTES;
  }
}
