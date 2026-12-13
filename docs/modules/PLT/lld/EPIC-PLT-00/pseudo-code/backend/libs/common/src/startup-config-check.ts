/**
 * @file    startup-config-check.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Holds the business rules of the story. In plain words: this is where the rule of the story is carried out.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-12
 *
 * @lld           LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @lld-file      docs/modules/PLT/lld/EPIC-PLT-00/LLD-EPIC-PLT-00-security-baseline-v0.1.md
 * @pseudo-source docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/common/src/startup-config-check.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-PLT00-005
 * @subtask ST-PLT00-005-BE-07
 */

export type Env = Readonly<Record<string, string | undefined>>;
export interface SettingRule { name: string; kind: 'string' | 'int' | 'bool' | 'url'; min?: number; max?: number }
export type Environment = 'production' | 'staging' | 'development';
export type Settings = Record<string, string | number | boolean>;

const DEFAULT_SECRETS = ['admin', 'password', 'changeme', 'change-me', 'postgres', 'root', 'secret', 'test', '123456'];
const isTrue = (v: string | undefined): boolean => v === 'true';

/**
 * StartupConfigCheck
 * Holds the business rules of the story.
 * In plain words: this is where the rule of the story is carried out.
 *
 * @rtm      epic EPIC-PLT-00; stories US-PLT00-005; workflows none; frd FR-159 to FR-166, FR-186.1, FR-186.2, FR-186.3, FR-186.4, FR-186.5; contracts none
 * @story    US-PLT00-005
 * @contract none
 * @ac       AC-SEC-PLT-62
 * @owasp   A05 AC-SEC-PLT-62
 */
export class StartupConfigCheck {
  /**
   * Check.
   * In plain words: refuse to start when a required setting is missing or invalid, and name every such setting (never its value).
   *
   * @story    US-PLT00-005
   * @subtask  ST-PLT00-005-BE-07
   * @contract none
   * @ac       AC-SEC-PLT-62
   * @dependencies none
   * @param   env - the settings read from the environment
   * @param   rules - the settings the service needs, with their type and limits
   * @returns the typed settings; throws `CONFIG_INVALID: NAME, NAME` listing the bad ones
   */
  check(env: Env, rules: readonly SettingRule[]): Settings {
    const out: Settings = {};
    const bad: string[] = [];
    for (const rule of rules) {
      const value = this.parse(env[rule.name], rule);
      if (value === undefined) bad.push(rule.name);
      else out[rule.name] = value;
    }
    if (bad.length) throw new Error(`CONFIG_INVALID: ${bad.join(', ')}`);
    return out;
  }

  /** The cookie flags, from configuration only; an insecure cookie is refused in production (AC-SEC-PLT-62, 41). */
  cookieFlags(settings: Settings, environment: Environment): { httpOnly: true; secure: boolean; sameSite: 'Strict' } {
    const secure = settings.COOKIE_SECURE;
    if (typeof secure !== 'boolean' || (environment === 'production' && !secure)) throw new Error('CONFIG_INVALID: COOKIE_SECURE');
    return { httpOnly: true, secure, sameSite: 'Strict' };
  }

  /** Names of the transport settings that are not secure; only production is judged (AC-SEC-PLT-06). */
  transportProblems(env: Env, environment: Environment): string[] {
    if (environment !== 'production') return [];
    const bad: string[] = [];
    if (!/sslmode=(require|verify-ca|verify-full)/.test(env.DATABASE_URL ?? '')) bad.push('DATABASE_URL');
    if (!(env.REDIS_URL ?? '').startsWith('rediss://')) bad.push('REDIS_URL');
    const outbound = (env.OUTBOUND_BASE_URLS ?? '').split(',').filter(Boolean);
    if (outbound.some((u) => !u.trim().startsWith('https://'))) bad.push('OUTBOUND_BASE_URLS');
    if (!isTrue(env.FORCE_HTTPS)) bad.push('FORCE_HTTPS');
    return bad;
  }

  /** Names of the storage and exposure settings that are not safe; only production is judged (AC-SEC-PLT-07, 28). */
  storageProblems(env: Env, environment: Environment): string[] {
    if (environment !== 'production') return [];
    const bad: string[] = [];
    if (!isTrue(env.ENCRYPTION_AT_REST)) bad.push('ENCRYPTION_AT_REST');
    if (!env.KEY_SERVICE_KEY_ID) bad.push('KEY_SERVICE_KEY_ID');
    for (const flag of ['ENABLE_API_DOCS', 'DEBUG']) if (isTrue(env[flag])) bad.push(flag);
    for (const [name, value] of Object.entries(env)) {
      if (/(PASSWORD|SECRET)$/.test(name) && value && DEFAULT_SECRETS.includes(value.toLowerCase())) bad.push(name);
    }
    return bad;
  }

  private parse(raw: string | undefined, rule: SettingRule): string | number | boolean | undefined {
    if (raw === undefined || raw === '') return undefined;
    if (rule.kind === 'bool') return raw === 'true' ? true : raw === 'false' ? false : undefined;
    if (rule.kind === 'int') return this.parseInt(raw, rule);
    if (rule.kind === 'url') return this.isUrl(raw) ? raw : undefined;
    return raw;
  }

  private parseInt(raw: string, rule: SettingRule): number | undefined {
    if (!/^-?\d+$/.test(raw)) return undefined;
    const n = Number(raw);
    return (rule.min !== undefined && n < rule.min) || (rule.max !== undefined && n > rule.max) ? undefined : n;
  }

  private isUrl(raw: string): boolean {
    try { return Boolean(new URL(raw)); } catch { return false; }
  }
}
