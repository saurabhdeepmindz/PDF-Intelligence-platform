/**
 * @file    application-authentication-rules.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the secret storage and the field rules. In plain words: these tests prove a secret is stored only as a salted hash, compared safely, and that a bad or broken stored value never matches.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-007-S03
 * @story    US-IDN01-007
 * @ac       AC-IDN-01, AC-IDN-02, AC-SEC-LGN-01-01, AC-SEC-LGN-01-02
 * @contract API-ACC-17
 * @subtask  ST-IDN01-007-BE-04
 */

import { RequestValidator } from '@pdf/security';
import { TOKEN_FIELD_RULES, hashSecret, requestedScopes, secretMatches } from './application-authentication-rules';

describe('application authentication rules', () => {
  it('stores a secret as a salted hash that is different each time and never contains the secret', () => {
    const a = hashSecret('correct-horse-battery-staple');
    const b = hashSecret('correct-horse-battery-staple');
    expect(a).not.toEqual(b);
    expect(a.startsWith('scrypt$')).toBe(true);
    expect(a).not.toContain('correct-horse');
  });
  it('matches the right secret and refuses a wrong one', () => {
    const h = hashSecret('correct-horse-battery-staple');
    expect(secretMatches('correct-horse-battery-staple', h)).toBe(true);
    expect(secretMatches('correct-horse-battery-stapl3', h)).toBe(false);
    expect(secretMatches('', h)).toBe(false);
  });
  it('never matches a broken or hostile stored value', () => {
    for (const bad of ['', 'plain', 'scrypt$x$y', 'scrypt$0$8$1$AA==$AA==', 'bcrypt$1$2$3$4$5', 'scrypt$99999999999$8$1$AA==$AA==']) expect(secretMatches('whatever-secret-123456', bad)).toBe(false);
  });
  it('reads the scopes asked for without repeats', () => {
    expect(requestedScopes(undefined)).toEqual([]);
    expect(requestedScopes('docs.read  docs.read docs.write')).toEqual(['docs.read', 'docs.write']);
  });
  it('accepts a good body and names the field of a bad one', () => {
    const v = new RequestValidator();
    expect(() => v.validate(TOKEN_FIELD_RULES, { grant_type: 'client_credentials', client_id: 'app-key-0001', client_secret: 'a-long-enough-secret!' })).not.toThrow();
    for (const [body, field] of [
      [{ grant_type: 'password', client_id: 'app-key-0001', client_secret: 'a-long-enough-secret!' }, 'grant_type'],
      [{ grant_type: 'client_credentials', client_id: 'x', client_secret: 'a-long-enough-secret!' }, 'client_id'],
      [{ grant_type: 'client_credentials', client_id: 'app-key-0001', client_secret: 'short' }, 'client_secret'],
      [{ grant_type: 'client_credentials', client_id: 'app-key-0001', client_secret: 'has space in the secret' }, 'client_secret'],
      [{ grant_type: 'client_credentials', client_id: "app';--drop", client_secret: 'a-long-enough-secret!' }, 'client_id'],
    ] as const) {
      expect(() => v.validate(TOKEN_FIELD_RULES, body)).toThrow();
      try { v.validate(TOKEN_FIELD_RULES, body); } catch (e) { expect((e as { fields: { field: string }[] }).fields.map((f) => f.field)).toContain(field); }
    }
  });
});
