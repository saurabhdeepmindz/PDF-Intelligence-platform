/**
 * @file    idempotency.interceptor.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Supports the story. In plain words: this helps the story work.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @lld-file      docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-006
 * @subtask ST-PLT00-006-BE-04
 */

export interface IdempotencyRecord { state: 'running' | 'done'; result?: unknown }
/** `begin` is atomic: it returns the record that already exists, or nothing when this call is the first and has now claimed the key. */
export interface IdempotencyStore {
  begin(key: string): Promise<IdempotencyRecord | undefined>;
  finish(key: string, result: unknown): Promise<void>;
  forget(key: string): Promise<void>;
}

/**
 * IdempotencyInterceptor
 * Supports the story.
 * In plain words: this helps the story work.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-006; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-006
 * @contract none
 * @ac       AC-SEC-PLT-20, AC-SEC-PLT-21, AC-SEC-PLT-22, AC-SEC-PLT-23, AC-SEC-PLT-24, AC-SEC-PLT-25
 * @owasp   A04 AC-SEC-PLT-21
 */
export class IdempotencyInterceptor {
  constructor(private readonly store: IdempotencyStore) {}

  /**
   * Intercept.
   * In plain words: return the first result for a repeated request; the action runs once per key.
   *
   * @story    US-PLT00-006
   * @subtask  ST-PLT00-006-BE-04
   * @contract none
   * @ac       AC-SEC-PLT-21
   * @dependencies none
   * @param   tenantId - whose action it is (the key is per tenant)
   * @param   key - the idempotency key the caller sent
   * @param   run - the action
   * @returns the result of the first run; throws IDEMPOTENCY_KEY_REQUIRED or IDEMPOTENT_REQUEST_IN_PROGRESS
   */
  async intercept<T>(tenantId: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    if (!key) throw new Error('IDEMPOTENCY_KEY_REQUIRED');
    const id = `${tenantId}:${key}`;
    const existing = await this.store.begin(id);
    if (existing?.state === 'done') return existing.result as T;
    if (existing) throw new Error('IDEMPOTENT_REQUEST_IN_PROGRESS');
    try {
      const result = await run();
      await this.store.finish(id, result);
      return result;
    } catch (e) {
      await this.store.forget(id);
      throw e;
    }
  }
}
