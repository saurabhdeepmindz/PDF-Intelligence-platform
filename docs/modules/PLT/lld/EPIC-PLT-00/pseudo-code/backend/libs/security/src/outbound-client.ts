/**
 * @file    outbound-client.ts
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
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/outbound-client.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-005
 * @subtask ST-PLT00-005-BE-06
 */

export interface OutboundSettings {
  allowed: readonly string[];
  timeoutMs: number;
  maxAttempts: number;
  baseDelayMs: number;
  breakerFailures: number;
  breakerOpenMs: number;
}
export interface FetchResponse { ok: boolean; status: number; json(): Promise<unknown> }
export type FetchFn = (url: string, init: { signal: AbortSignal }) => Promise<FetchResponse>;
export type SleepFn = (ms: number) => Promise<void>;

const PRIVATE_HOST = /^(localhost|.*\.local|.*\.internal|\d{1,3}(\.\d{1,3}){3}|\[.*\])$/i;

/**
 * OutboundClient
 * Supports the story.
 * In plain words: this helps the story work.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-005; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-005
 * @contract none
 * @ac       AC-SEC-PLT-26, AC-SEC-PLT-27, AC-SEC-PLT-28, AC-SEC-PLT-29, AC-SEC-PLT-30, AC-SEC-PLT-31, AC-SEC-PLT-32, AC-SEC-PLT-33, AC-SEC-PLT-34, AC-SEC-PLT-35, AC-SEC-PLT-36, AC-SEC-PLT-43
 * @owasp   A10 AC-SEC-PLT-53
 * @owasp   A10 AC-SEC-PLT-54
 * @owasp   A10 AC-SEC-PLT-55
 */
export class OutboundClient {
  private failures = 0;
  private openUntil = 0;

  constructor(
    private readonly settings: OutboundSettings,
    private readonly fetchFn: FetchFn = (url, init) => fetch(url, { ...init, redirect: 'error' }) as Promise<FetchResponse>,
    private readonly sleep: SleepFn = (ms) => new Promise((r) => setTimeout(r, ms)),
    private readonly now: () => number = Date.now,
  ) {}

  /**
   * Call.
   * In plain words: call an outside address that is in the configuration, with a timeout, growing waits between tries, a breaker, and no internal detail in errors.
   *
   * @story    US-PLT00-005
   * @subtask  ST-PLT00-005-BE-06
   * @contract none
   * @ac       AC-SEC-PLT-53, AC-SEC-PLT-54, AC-SEC-PLT-55
   * @dependencies none
   * @param   url - the full address; it must start with an address from the configuration
   * @returns the answer body; throws OUTBOUND_REFUSED, UPSTREAM_BREAKER_OPEN, UPSTREAM_REJECTED or UPSTREAM_UNAVAILABLE
   */
  async call(url: string): Promise<unknown> {
    this.assertAllowed(url);
    if (this.now() < this.openUntil) throw new Error('UPSTREAM_BREAKER_OPEN');
    const trial = this.openUntil > 0;
    const attempts = trial ? 1 : this.settings.maxAttempts;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      const outcome = await this.once(url);
      if (outcome.done) { this.failures = 0; this.openUntil = 0; return outcome.body; }
      if (outcome.final) throw new Error('UPSTREAM_REJECTED');
      this.noteFailure(trial);
      if (this.now() < this.openUntil) break;
      if (attempt < attempts) await this.sleep(this.settings.baseDelayMs * 2 ** (attempt - 1));
    }
    throw new Error('UPSTREAM_UNAVAILABLE');
  }

  private assertAllowed(url: string): void {
    let u: URL;
    try { u = new URL(url); } catch { throw new Error('OUTBOUND_REFUSED'); }
    const listed = this.settings.allowed.some((base) => u.origin === new URL(base).origin);
    if (u.protocol !== 'https:' || u.username || u.password || PRIVATE_HOST.test(u.hostname) || !listed) throw new Error('OUTBOUND_REFUSED');
  }

  private async once(url: string): Promise<{ done: boolean; final?: boolean; body?: unknown }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.settings.timeoutMs);
    try {
      const res = await this.fetchFn(url, { signal: controller.signal });
      if (res.ok) return { done: true, body: await res.json() };
      return { done: false, final: res.status >= 400 && res.status < 500 && res.status !== 429 };
    } catch {
      return { done: false };
    } finally {
      clearTimeout(timer);
    }
  }

  private noteFailure(trial: boolean): void {
    this.failures += 1;
    if (trial || this.failures >= this.settings.breakerFailures) {
      this.openUntil = this.now() + this.settings.breakerOpenMs;
      this.failures = 0;
    }
  }
}
