/**
 * @file    security-settings-rules.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the sign-in settings rules. In plain words: these tests prove which outside addresses are refused (insecure, machine address, inside name, with password or port) and that sign-in cannot be switched on half set.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-008-S01, J01
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-01 to AC-SEC-PADM-08-07
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @subtask  ST-IDN01-008-BE-02
 */

import { DEFAULT_SETTINGS, addressProblem, consistencyProblems } from './security-settings-rules';

describe('security settings rules', () => {
  it('accepts a secure public address', () => {
    expect(addressProblem('https://login.example.org/.well-known/jwks.json')).toBeUndefined();
    expect(addressProblem('https://idp.example.org')).toBeUndefined();
  });
  it.each([
    'https://127.0.0.1/keys', 'https://10.0.0.5/keys', 'https://localhost/keys', 'https://[::1]/keys', 'https://idp/keys', 'https://idp.internal/keys',
    'https://corp.local/keys', 'https://user:pw@idp.example.org/keys', 'https://idp.example.org:8443/keys', 'https://idp.example.org/keys#frag', 'not an address',
  ])('refuses %s', (url) => { expect(addressProblem(url)).toBeDefined(); });
  it('sign-in switched on needs issuer, audience and key address', () => {
    expect(consistencyProblems(DEFAULT_SETTINGS)).toEqual([]);
    expect(consistencyProblems({ ...DEFAULT_SETTINGS, ssoMethod: 'oidc' }).map((p) => p.field)).toEqual(['issuer', 'audience', 'jwks_uri']);
    expect(consistencyProblems({ ...DEFAULT_SETTINGS, ssoMethod: 'oidc', issuer: 'https://a.example.org', audience: 'x', jwksUri: 'https://a.example.org/k' })).toEqual([]);
  });
});
