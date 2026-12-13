/**
 * @file    rate-limiter.ts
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
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/rate-limiter.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-006
 * @subtask ST-PLT00-006-BE-05
 */

export interface RateRule { limit: number; windowSeconds: number }
/** `hit` adds one to the counter of the key in its window and returns the new count and when the window ends (Redis in production). */
export interface CounterStore { hit(key: string, windowMs: number): Promise<{ count: number; resetAt: number }> }
export interface RateResult { allowed: boolean; remaining: number; retryAfterSeconds: number; headers: Record<string, string> }

/**
 * RateLimiter
 * Supports the story.
 * In plain words: this helps the story work.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-006; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-006
 * @contract none
 * @ac       AC-SEC-PLT-20, AC-SEC-PLT-21, AC-SEC-PLT-22, AC-SEC-PLT-23, AC-SEC-PLT-24, AC-SEC-PLT-25
 * @owasp   A04 AC-SEC-PLT-22
 * @owasp   A04 AC-SEC-PLT-23
 * @owasp   A04 AC-SEC-PLT-24
 * @owasp   A04 AC-SEC-PLT-25
 */
export class RateLimiter {
  constructor(private readonly store: CounterStore, private readonly now: () => number = Date.now) {}

  /**
   * Check.
   * In plain words: count this call; refuse it when the limit for the window is passed, with the standard headers.
   *
   * @story    US-PLT00-006
   * @subtask  ST-PLT00-006-BE-05
   * @contract none
   * @ac       AC-SEC-PLT-22
   * @dependencies none
   * @param   key - what is limited, for example `ip:1.2.3.4:sign-in`
   * @param   rule - the limit and the window
   * @returns whether the call may go on, the calls left, the wait time and the headers
   */
  async check(key: string, rule: RateRule): Promise<RateResult> {
    const { count, resetAt } = await this.store.hit(key, rule.windowSeconds * 1000);
    const allowed = count <= rule.limit;
    const remaining = Math.max(0, rule.limit - count);
    const retryAfterSeconds = allowed ? 0 : Math.max(1, Math.ceil((resetAt - this.now()) / 1000));
    const headers: Record<string, string> = { 'X-RateLimit-Limit': String(rule.limit), 'X-RateLimit-Remaining': String(remaining) };
    if (!allowed) headers['Retry-After'] = String(retryAfterSeconds);
    return { allowed, remaining, retryAfterSeconds, headers };
  }

  /** Refuse a request body over the stated size in bytes (AC-SEC-PLT-22). */
  assertSize(bytes: number, maxBytes: number): void {
    if (bytes > maxBytes) throw new Error('REQUEST_TOO_LARGE');
  }

  /** The page size to use: the default when none is asked, an error when it is invalid or over the maximum (AC-SEC-PLT-22). */
  pageSize(asked: number | undefined, rule: { default: number; max: number }): number {
    if (asked === undefined) return rule.default;
    if (!Number.isInteger(asked) || asked < 1) throw new Error('PAGE_SIZE_INVALID');
    if (asked > rule.max) throw new Error('PAGE_SIZE_TOO_LARGE');
    return asked;
  }
}
