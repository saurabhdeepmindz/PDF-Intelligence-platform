/**
 * @file    startup-config-check.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security tests of the start-up configuration check. In plain words: a service refuses to start when a
 * required setting is missing or wrong and names the setting; security durations and cookie flags come only
 * from configuration; transport and storage settings are secure in production.
 *
 * @tc       TC-PLT00-005-S20, TC-PLT00-003-S01, TC-PLT00-003-S02
 * @story    US-PLT00-005
 * @ac       AC-SEC-PLT-62, AC-SEC-PLT-06, AC-SEC-PLT-07, AC-SEC-PLT-28
 * @contract none
 * @subtask  ST-PLT00-005-BE-07
 */
import { SettingRule, StartupConfigCheck } from './startup-config-check';

const RULES: SettingRule[] = [
  { name: 'SESSION_IDLE_SECONDS', kind: 'int', min: 60, max: 86_400 },
  { name: 'LOCK_MINUTES', kind: 'int', min: 1, max: 1440 },
  { name: 'COOKIE_SECURE', kind: 'bool' },
  { name: 'DATABASE_URL', kind: 'url' },
];
const GOOD = { SESSION_IDLE_SECONDS: '900', LOCK_MINUTES: '15', COOKIE_SECURE: 'true', DATABASE_URL: 'postgres://u@db:5432/app?sslmode=require' };

describe('StartupConfigCheck', () => {
  const c = new StartupConfigCheck();

  // In plain words: a missing or invalid setting stops the start and the message names it, never its value.
  it('TC-PLT00-005-S20 refuses to start for a missing or invalid setting and names it without showing the value', () => {
    expect(c.check(GOOD, RULES)).toMatchObject({ SESSION_IDLE_SECONDS: 900, LOCK_MINUTES: 15, COOKIE_SECURE: true });
    expect(() => c.check({ ...GOOD, LOCK_MINUTES: undefined }, RULES)).toThrow('CONFIG_INVALID: LOCK_MINUTES');
    expect(() => c.check({ ...GOOD, SESSION_IDLE_SECONDS: '5' }, RULES)).toThrow('CONFIG_INVALID: SESSION_IDLE_SECONDS');
    expect(() => c.check({ ...GOOD, COOKIE_SECURE: 'maybe' }, RULES)).toThrow('CONFIG_INVALID: COOKIE_SECURE');
    let message = '';
    try { c.check({ ...GOOD, DATABASE_URL: 'not a url secret-value-xyz' }, RULES); } catch (e) { message = (e as Error).message; }
    expect(message).toContain('DATABASE_URL');
    expect(message).not.toContain('secret-value-xyz');
  });

  it('TC-PLT00-005-S20 reports every bad setting in one message, not only the first', () => {
    expect(() => c.check({}, RULES)).toThrow(/SESSION_IDLE_SECONDS.*LOCK_MINUTES.*COOKIE_SECURE.*DATABASE_URL/);
  });

  // In plain words: cookie flags and durations are handed out from configuration only, and a weak cookie is refused.
  it('TC-PLT00-005-S20 hands out cookie flags from configuration and refuses an insecure cookie in production', () => {
    expect(c.cookieFlags({ COOKIE_SECURE: true }, 'production')).toEqual({ httpOnly: true, secure: true, sameSite: 'Strict' });
    expect(() => c.cookieFlags({ COOKIE_SECURE: false }, 'production')).toThrow('CONFIG_INVALID: COOKIE_SECURE');
    expect(c.cookieFlags({ COOKIE_SECURE: false }, 'development').secure).toBe(false);
    expect(() => c.cookieFlags({}, 'development')).toThrow('CONFIG_INVALID: COOKIE_SECURE');
  });

  // In plain words: in production, the database, cache and outside calls use secure transport.
  it('TC-PLT00-003-S01 refuses insecure transport settings in production and names them', () => {
    const ok = { DATABASE_URL: 'postgres://u@db:5432/app?sslmode=require', REDIS_URL: 'rediss://cache:6379', OUTBOUND_BASE_URLS: 'https://a.example,https://b.example', FORCE_HTTPS: 'true' };
    expect(c.transportProblems(ok, 'production')).toEqual([]);
    expect(c.transportProblems({ ...ok, DATABASE_URL: 'postgres://u@db/app' }, 'production')).toEqual(['DATABASE_URL']);
    expect(c.transportProblems({ ...ok, REDIS_URL: 'redis://cache:6379' }, 'production')).toEqual(['REDIS_URL']);
    expect(c.transportProblems({ ...ok, OUTBOUND_BASE_URLS: 'http://a.example' }, 'production')).toEqual(['OUTBOUND_BASE_URLS']);
    expect(c.transportProblems({ ...ok, FORCE_HTTPS: 'false' }, 'production')).toEqual(['FORCE_HTTPS']);
    expect(c.transportProblems({ DATABASE_URL: 'postgres://u@db/app' }, 'development')).toEqual([]);
  });

  // In plain words: encryption at rest is on and the keys sit in a key service; no default credentials, no debug pages in production.
  it('TC-PLT00-003-S02 refuses a production configuration without encryption at rest, a key service, or with defaults and debug pages', () => {
    const ok = { ENCRYPTION_AT_REST: 'true', KEY_SERVICE_KEY_ID: 'alias/pdf-data', ENABLE_API_DOCS: 'false', DEBUG: 'false', ADMIN_PASSWORD: undefined };
    expect(c.storageProblems(ok, 'production')).toEqual([]);
    expect(c.storageProblems({ ...ok, ENCRYPTION_AT_REST: 'false' }, 'production')).toEqual(['ENCRYPTION_AT_REST']);
    expect(c.storageProblems({ ...ok, KEY_SERVICE_KEY_ID: '' }, 'production')).toEqual(['KEY_SERVICE_KEY_ID']);
    expect(c.storageProblems({ ...ok, ENABLE_API_DOCS: 'true', DEBUG: 'true' }, 'production')).toEqual(['ENABLE_API_DOCS', 'DEBUG']);
    expect(c.storageProblems({ ...ok, ADMIN_PASSWORD: 'admin' }, 'production')).toEqual(['ADMIN_PASSWORD']);
    expect(c.storageProblems({ ENCRYPTION_AT_REST: 'false' }, 'development')).toEqual([]);
  });
});
