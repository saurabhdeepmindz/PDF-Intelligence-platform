/**
 * @file    application-authentication-rules.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The field rules and the secret check of the application token call. In plain words: which fields the call may carry, how a secret is stored (only as a salted hash) and compared, and how a requested scope is read. {blue}The field list and the token life are suggestions; the owner to confirm.{/blue}
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/application-authentication-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-007
 * @ac       AC-IDN-01, AC-IDN-02, AC-SEC-LGN-01-01, AC-SEC-LGN-01-02
 * @contract API-ACC-17
 * @subtask  ST-IDN01-007-BE-04
 */

import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { FieldRule } from '@pdf/security';

export const GRANT_TYPE = 'client_credentials';
/** How long a token lives, in seconds (a suggestion; the owner to confirm). */
export const TOKEN_LIFETIME_SECONDS = 900;
const SCRYPT = { N: 16384, r: 8, p: 1, keyLength: 32 } as const;

/** API-ACC-17 body. The secret travels only here, never in the address (FR-159, rule of the story). */
export const TOKEN_FIELD_RULES: Readonly<Record<string, FieldRule>> = {
  grant_type: { type: 'enum', values: [GRANT_TYPE] },
  client_id: { type: 'string', min: 8, max: 80, pattern: /^[A-Za-z0-9._:-]+$/ },
  client_secret: { type: 'string', min: 16, max: 200, pattern: /^[\x21-\x7e]+$/ },
  scope: { type: 'string', min: 1, max: 300, pattern: /^[a-z0-9_.:\- ]+$/, optional: true },
};

/** Store a secret as `scrypt$N$r$p$salt$hash` (a new random salt each time). */
export function hashSecret(secret: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(secret, salt, SCRYPT.keyLength, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), hash.toString('base64')].join('$');
}

/** Compare a secret with a stored hash in constant time; a malformed stored value never matches. */
export function secretMatches(secret: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [n, r, p] = [Number(parts[1]), Number(parts[2]), Number(parts[3])];
  if (![n, r, p].every((x) => Number.isInteger(x) && x > 0 && x <= 1 << 20)) return false;
  const expected = Buffer.from(parts[5], 'base64');
  const actual = scryptSync(secret, Buffer.from(parts[4], 'base64'), expected.length, { N: n, r, p });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** The scopes asked for, as a list without repeats; none asked means all the key allows. */
export function requestedScopes(scope: string | undefined): string[] {
  return [...new Set((scope ?? '').split(' ').filter((s) => s.length > 0))];
}
