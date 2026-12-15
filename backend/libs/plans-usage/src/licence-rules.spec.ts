/**
 * @file    licence-rules.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the licence rules. In plain words: a key is checked offline against the public key, a wrong signature or content is refused, and the state and mode follow the date.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-008
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-09, API-USG-10
 * @subtask  ST-USG01-008-BE-04
 */


import { generateKeyPairSync } from 'node:crypto';
import { LICENCE_RULES, WARN_DAYS, checkKey, daysLeft, digestOf, modeOf, stateOf } from './licence-rules';
import { makeKeyPair, signKey } from './testing/licence-keys';
import type { TestLicenceBody } from './testing/licence-keys';

const { publicPem, privateKey } = makeKeyPair();

describe('checkKey', () => {
  it('accepts a key signed by the solution provider and reads what it allows', () => {
    const r = checkKey(signKey(privateKey, { features: ['search', 'review'], limits: { storage_gb: 50 } }), publicPem);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.payload).toMatchObject({ customer: 'Test customer', features: ['search', 'review'], limits: { storage_gb: 50 }, expiresAt: new Date('2027-12-31T00:00:00Z') });
  });
  it('refuses a key signed with another key', () => {
    const other = generateKeyPairSync('ed25519').privateKey;
    expect(checkKey(signKey(other, {}), publicPem)).toEqual({ ok: false, reason: 'signature' });
  });
  it('refuses a key whose content was changed after signing', () => {
    const parts = signKey(privateKey, {}).split('.');
    const forged = Buffer.from(JSON.stringify({ v: 1, customer: 'Thief', features: ['pipelines'], limits: {}, issued_at: '2026-01-01T00:00:00Z', expires_at: '2099-01-01T00:00:00Z' })).toString('base64url');
    expect(checkKey(`${parts[0]}.${forged}.${parts[2]}`, publicPem)).toEqual({ ok: false, reason: 'signature' });
  });
  it('refuses a key of the wrong shape and one that cannot be checked here', () => {
    expect(checkKey('PDFI1.only-two', publicPem)).toEqual({ ok: false, reason: 'format' });
    expect(checkKey('OTHER.a.b', publicPem)).toEqual({ ok: false, reason: 'format' });
    expect(checkKey(signKey(privateKey, {}), undefined)).toEqual({ ok: false, reason: 'unavailable' });
    expect(checkKey(signKey(privateKey, {}), 'not a key')).toEqual({ ok: false, reason: 'unavailable' });
  });
  it('refuses signed content that is not a licence', () => {
    const bad: TestLicenceBody[] = [{ v: 2 }, { features: ['nope'] }, { features: ['search', 'search'] }, { limits: { bogus: 1 } }, { limits: { storage_gb: 0 } }, { customer: '' }, { expires_at: '2025-01-01T00:00:00Z' }, { issued_at: 'yesterday' }];
    for (const body of bad) {
      expect(checkKey(signKey(privateKey, body), publicPem)).toEqual({ ok: false, reason: 'content' });
    }
  });
});

describe('state and mode', () => {
  const now = new Date('2026-12-14T00:00:00Z');
  const in_ = (days: number) => new Date(now.getTime() + days * 86_400_000);
  it('is valid, expiring within the warning days, and expired from the last date', () => {
    expect(stateOf(in_(WARN_DAYS + 1), now)).toBe('valid');
    expect(stateOf(in_(WARN_DAYS), now)).toBe('expiring');
    expect(stateOf(in_(1), now)).toBe('expiring');
    expect(stateOf(now, now)).toBe('expired');
    expect(daysLeft(in_(10), now)).toBe(10);
  });
  it('serves normally, warns, then reads only after the last date, and says so', () => {
    expect(modeOf([], now).mode).toBe('none');
    expect(modeOf([in_(90)], now).mode).toBe('normal');
    expect(modeOf([in_(5)], now)).toMatchObject({ mode: 'warning' });
    expect(modeOf([in_(5)], now).message).toContain('5 days');
    const over = modeOf([in_(-1)], now);
    expect(over.mode).toBe('read_only');
    expect(over.message).toContain('read');
  });
  it('goes by the licence with the latest date', () => {
    expect(modeOf([in_(-30), in_(90)], now).mode).toBe('normal');
  });
  it('keeps only a digest of a key and accepts only the key shape in the request', () => {
    expect(digestOf('abc')).toMatch(/^[0-9a-f]{64}$/);
    const re = LICENCE_RULES.activate.licence_key.pattern as RegExp;
    expect(re.test('PDFI1.abc_-.def_-')).toBe(true);
    expect(re.test('PDFI1.abc')).toBe(false);
    expect(re.test("PDFI1.a'b.c")).toBe(false);
  });
});
