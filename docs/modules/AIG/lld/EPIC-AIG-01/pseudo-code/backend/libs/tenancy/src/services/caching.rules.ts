/**
 * @file    caching.rules.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Holds the business rules of reusing AI results. In plain words: look for an earlier result of the same tenant for the same task, prompt version, model and input; reuse it only while it lives; otherwise compute, store and mark what was reused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/services/caching.rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-010
 * @ac       AC-AIG-14, AC-AIG-15, AC-AIG-16
 * @contract none
 * @subtask  ST-AIG01-010-BE-01
 */


import { CACHE_REQUEST_RULES, cacheKey } from '../ai-cache-rules';
import type { CacheRequest } from '../ai-cache-rules';
import { CachingPolicy } from '../policies/caching.policy';
import type { CachingRepository } from '../repositories/caching';
import type { TenantSettingsRepository } from '../repositories/tenant-level-configuration';
import { effectiveSettings } from './tenant-settings.merge';
import type { RequestValidator } from '@pdf/security';

export interface Reused<T> { result: T; cached: boolean; ageSeconds?: number }
/** What the model call returns: the result, and whether it may be kept (a failed or invalid answer must not be). */
export interface Computed<T> { result: T; cacheable: boolean }

/**
 * CachingRules
 * Holds the business rules of the story. No route: the AI gateway calls it for each request.
 * In plain words: the key holds the tenant, so a result never crosses to another tenant; the period comes from the tenant's own setting each time;
 * a result is reused only while it lives; a different prompt version or model is a different key, so it is never reused; every reused result is marked
 * `cached` so cost and quality reports can tell it apart; an unreadable setting switches reuse off.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-010; workflows W26, W27, W34; frd FR-173.1, FR-173.2, FR-173.3, FR-173.4; contracts none
 * @story    US-AIG01-010
 * @contract none
 * @ac       AC-AIG-14, AC-AIG-15, AC-AIG-16
 */
export class CachingRules {
  private readonly policy = new CachingPolicy();

  constructor(
    private readonly cache: CachingRepository,
    private readonly settings: TenantSettingsRepository,
    private readonly validator: RequestValidator,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** FR-173.3: the reuse period of this tenant in hours, read each time; 0 when it cannot be read. */
  async checkFR173_3(tenantId: string): Promise<number> {
    try { return this.policy.hoursOf(effectiveSettings(await this.settings.find(tenantId)).values.ai_cache_hours); } catch { return 0; }
  }

  /** FR-173.1 and FR-173.2: the stored result for this request of this tenant, or undefined. An entry that has lived out is removed. */
  async checkFR173_1<T = unknown>(req: CacheRequest): Promise<Reused<T> | undefined> {
    const r = this.validator.validate(CACHE_REQUEST_RULES, req) as unknown as CacheRequest;
    const hours = await this.checkFR173_3(r.tenantId);
    const key = cacheKey(r);
    const entry = await this.cache.find(r.tenantId, key);
    const decision = this.policy.canReuse(r.tenantId, hours, entry, this.now());
    if (!decision.reuse) {
      if (decision.reason === 'EXPIRED') await this.cache.remove(r.tenantId, key);
      return undefined;
    }
    await this.cache.recordHit(r.tenantId, key);
    return { result: (entry as NonNullable<typeof entry>).result as T, cached: true, ageSeconds: Math.max(0, Math.floor((this.now().getTime() - (entry as NonNullable<typeof entry>).createdAt.getTime()) / 1000)) };
  }

  /** Keep a result for later reuse; false when it may not be kept. */
  async store(req: CacheRequest, result: unknown): Promise<boolean> {
    const r = this.validator.validate(CACHE_REQUEST_RULES, req) as unknown as CacheRequest;
    const hours = await this.checkFR173_3(r.tenantId);
    if (!this.policy.storable(hours, result)) return false;
    await this.cache.save({ tenantId: r.tenantId, cacheKey: cacheKey(r), task: r.task, result, expiresAt: this.policy.expiresAt(this.now(), hours) });
    return true;
  }

  /** FR-173.4: reuse an earlier result (marked `cached: true`) or compute, keep what may be kept, and return it marked `cached: false`. */
  async checkFR173_4<T>(req: CacheRequest, compute: () => Promise<Computed<T>>): Promise<Reused<T>> {
    const hit = await this.checkFR173_1<T>(req);
    if (hit) return hit;
    const done = await compute();
    if (done.cacheable) await this.store(req, done.result);
    return { result: done.result, cached: false };
  }

  /** Remove every result whose life has ended (run on a schedule); returns how many. */
  purgeExpired(): Promise<number> { return this.cache.removeExpired(this.now()); }
}
