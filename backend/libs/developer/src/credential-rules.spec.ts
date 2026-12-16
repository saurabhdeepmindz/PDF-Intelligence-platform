/**
 * @file    credential-rules.spec.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Tests of the credential rules. In plain words: ids and secrets are random and unlike each other, lists are checked item by item, a key must end in the future within two years.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-007
 * @ac       AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22, AC-DEV-23, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03, AC-SEC-DEV-04
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @subtask  ST-DEV01-007-BE-04
 */


import { checkExpiry, checkOperations, checkRedirects, checkScopes, newClientId, newKeyId, newSecret, statusOf } from './credential-rules';

const fields = (f: () => unknown): string[] => { try { f(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((x) => x.field); } };
const NOW = new Date('2026-12-16T10:00:00Z');

describe('ids and secrets', () => {
  it('are random, long enough and different from each other', () => {
    expect(newKeyId()).toMatch(/^key_[0-9a-f]{18}$/);
    expect(newClientId()).toMatch(/^cli_[0-9a-f]{18}$/);
    expect(newSecret().length).toBeGreaterThanOrEqual(40);
    expect(new Set(Array.from({ length: 50 }, newSecret)).size).toBe(50);
    expect(newKeyId()).not.toBe(newKeyId());
  });
});

describe('lists', () => {
  it('accepts no operations at all, or well-formed names', () => {
    expect(checkOperations(undefined)).toEqual([]);
    expect(checkOperations(['jobs.read', 'documents:write'])).toEqual(['jobs.read', 'documents:write']);
  });
  it('names the item that is wrong', () => {
    expect(fields(() => checkOperations('all'))).toEqual(['allowed_operations']);
    expect(fields(() => checkOperations(['ok', 'x y']))).toEqual(['allowed_operations.1']);
    expect(fields(() => checkOperations(['a', 'a']))).toEqual(['allowed_operations.1']);
    expect(fields(() => checkOperations(Array.from({ length: 31 }, (_, i) => `op${i}`)))).toEqual(['allowed_operations']);
  });
  it('accepts https addresses and local http addresses only', () => {
    expect(checkRedirects(['https://app.example.com/cb', 'http://localhost:3000/cb'])).toHaveLength(2);
    expect(fields(() => checkRedirects(['http://app.example.com/cb']))).toEqual(['redirect_uris.0']);
    expect(fields(() => checkRedirects(['javascript:alert(1)']))).toEqual(['redirect_uris.0']);
    expect(fields(() => checkRedirects([]))).toEqual(['redirect_uris']);
    expect(fields(() => checkRedirects(undefined))).toEqual(['redirect_uris']);
  });
  it('accepts the scopes the platform offers and no others', () => {
    expect(checkScopes(['documents:read'])).toEqual(['documents:read']);
    expect(fields(() => checkScopes(['admin:all']))).toEqual(['scopes.0']);
    expect(fields(() => checkScopes([]))).toEqual(['scopes']);
  });
});

describe('checkExpiry', () => {
  it('keeps none as none and a time in the next two years as it is', () => {
    expect(checkExpiry(undefined, NOW)).toBeUndefined();
    expect(checkExpiry('2027-06-01T00:00:00Z', NOW)).toEqual(new Date('2027-06-01T00:00:00Z'));
  });
  it('refuses a time that has passed, is now, or is more than two years away', () => {
    expect(fields(() => checkExpiry('2026-12-16T09:00:00Z', NOW))).toEqual(['expires_at']);
    expect(fields(() => checkExpiry('2026-12-16T10:00:00Z', NOW))).toEqual(['expires_at']);
    expect(fields(() => checkExpiry('2029-01-01T00:00:00Z', NOW))).toEqual(['expires_at']);
  });
});

describe('statusOf', () => {
  it('is revoked before expired before active', () => {
    expect(statusOf({}, NOW)).toBe('active');
    expect(statusOf({ expiresAt: new Date('2026-12-16T09:00:00Z') }, NOW)).toBe('expired');
    expect(statusOf({ expiresAt: new Date('2026-12-16T09:00:00Z'), revokedAt: new Date() }, NOW)).toBe('revoked');
    expect(statusOf({ expiresAt: new Date('2027-01-01T00:00:00Z') }, NOW)).toBe('active');
  });
});
