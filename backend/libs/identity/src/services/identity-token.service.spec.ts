/**
 * @file    identity-token.service.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the identity token check. In plain words: these tests prove a token is accepted only if correctly signed, not expired and issued by the right issuer for the right audience, and that every attempt is recorded without the token.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-008-S06, J01
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-01 to AC-SEC-PADM-08-07
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @subtask  ST-IDN01-008-BE-02
 */

import { generateKeyPairSync, sign } from 'node:crypto';
import { InMemorySecuritySettings } from '../testing/in-memory-security-settings';
import type { Jwk } from '../identity-token-rules';
import { IdentityTokenService } from './identity-token.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const ISS = 'https://idp.example.org';
const AUD = 'pdf-platform';
const NOW = 1_800_000_000;
const pair = generateKeyPairSync('rsa', { modulusLength: 2048 });
const other = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = (k: typeof pair): Jwk => ({ ...(k.publicKey.export({ format: 'jwk' }) as Jwk), kid: 'k1' });
const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url');
function token(payload: Record<string, unknown>, opts: { key?: typeof pair; alg?: string; kid?: string } = {}): string {
  const head = b64({ alg: opts.alg ?? 'RS256', kid: opts.kid ?? 'k1', typ: 'JWT' });
  const body = b64({ iss: ISS, aud: AUD, sub: 'user-1', exp: NOW + 600, email: 'a@b.test', roles: ['Editor', 5, 'Reader'], ...payload });
  return `${head}.${body}.${sign('RSA-SHA256', Buffer.from(`${head}.${body}`), (opts.key ?? pair).privateKey).toString('base64url')}`;
}

async function build(configured = true) {
  const settings = new InMemorySecuritySettings();
  if (configured) await settings.inTransaction((tx) => settings.save(tx, T1, { ssoMethod: 'oidc', issuer: ISS, audience: AUD, jwksUri: `${ISS}/keys`, accessTokenMinutes: 15, sessionMaxHours: 8, allowedNetworks: [] }, 'x'));
  const rows: Record<string, unknown>[] = [];
  const keys = { find: async (_u: string, kid?: string) => (kid === 'k1' ? jwk(pair) : undefined) };
  return { rows, service: new IdentityTokenService(settings, keys, { write: async (e) => { rows.push(e as never); } }, () => NOW) };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('IdentityTokenService', () => {
  it('accepts a correctly signed, current token for this tenant and records the sign-in', async () => {
    const { service, rows } = await build();
    expect(await service.accept(T1, token({}))).toEqual({ subject: 'user-1', email: 'a@b.test', hostRoles: ['Editor', 'Reader'], expiresAt: NOW + 600 });
    expect(rows[0]).toMatchObject({ action: 'sign_in', result: 'success', tenantId: T1, detail: { method: 'oidc', subject: 'user-1' } });
  });
  it.each([
    ['signed with another key', () => token({}, { key: other }), 'BAD_SIGNATURE'],
    ['expired', () => token({ exp: NOW - 120 }), 'EXPIRED'],
    ['not yet valid', () => token({ nbf: NOW + 600 }), 'NOT_YET_VALID'],
    ['wrong issuer', () => token({ iss: 'https://evil.example.org' }), 'WRONG_ISSUER'],
    ['wrong audience', () => token({ aud: 'someone-else' }), 'WRONG_AUDIENCE'],
    ['no subject', () => token({ sub: '' }), 'MISSING_SUBJECT'],
    ['unknown key id', () => token({}, { kid: 'zzz' }), 'UNKNOWN_KEY'],
    ['algorithm none', () => `${b64({ alg: 'none' })}.${b64({ iss: ISS, aud: AUD, sub: 'x', exp: NOW + 60 })}.`, 'MALFORMED'],
    ['algorithm HS256', () => token({}, { alg: 'HS256' }), 'ALGORITHM_NOT_ALLOWED'],
    ['not a token', () => 'abc', 'MALFORMED'],
  ])('refuses a token that is %s, recording only the reason', async (_n, make, reason) => {
    const { service, rows } = await build();
    expect(await code(service.accept(T1, make()))).toBe('INVALID_IDENTITY_TOKEN');
    expect(rows[0]).toMatchObject({ result: 'refused', detail: { method: 'oidc', code: reason } });
    expect(JSON.stringify(rows)).not.toContain('eyJ');
  });
  it('a non-string and a tenant with sign-in switched off are refused', async () => {
    const { service, rows } = await build();
    expect(await code(service.accept(T1, 42))).toBe('INVALID_IDENTITY_TOKEN');
    const off = await build(false);
    expect(await code(off.service.accept(T1, token({})))).toBe('INVALID_IDENTITY_TOKEN');
    expect(off.rows[0]).toMatchObject({ detail: { code: 'NOT_CONFIGURED' } });
    expect(rows[0]).toMatchObject({ detail: { code: 'MALFORMED' } });
  });
  it('a clock a minute late still accepts; a failing key lookup refuses', async () => {
    const { service } = await build();
    expect(await code(service.accept(T1, token({ exp: NOW - 30 })))).toBe('OK');
    const settings = new InMemorySecuritySettings();
    await settings.inTransaction((tx) => settings.save(tx, T1, { ssoMethod: 'oidc', issuer: ISS, audience: AUD, jwksUri: `${ISS}/keys`, accessTokenMinutes: 15, sessionMaxHours: 8, allowedNetworks: [] }, 'x'));
    const broken = new IdentityTokenService(settings, { find: async () => { throw new Error('NETWORK'); } }, { write: async () => undefined }, () => NOW);
    expect(await code(broken.accept(T1, token({})))).toBe('INVALID_IDENTITY_TOKEN');
  });
  it('a non-RSA key never matches', async () => {
    const settings = new InMemorySecuritySettings();
    await settings.inTransaction((tx) => settings.save(tx, T1, { ssoMethod: 'oidc', issuer: ISS, audience: AUD, jwksUri: `${ISS}/keys`, accessTokenMinutes: 15, sessionMaxHours: 8, allowedNetworks: [] }, 'x'));
    const svc = new IdentityTokenService(settings, { find: async () => ({ kty: 'oct', kid: 'k1' }) }, { write: async () => undefined }, () => NOW);
    expect(await code(svc.accept(T1, token({})))).toBe('INVALID_IDENTITY_TOKEN');
  });
});
