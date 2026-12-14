/**
 * @file    identity-token-rules.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The rules for accepting an identity token from the organisation's sign-in service. In plain words: a token is accepted only if it is signed with a key of the organisation, has not expired, and was issued by the right issuer for the right audience.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/identity-token-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-07, AC-SEC-IDN-01
 * @contract none
 * @subtask  ST-IDN01-008-BE-02
 */

import { createPublicKey, verify } from 'node:crypto';

export interface Jwk { kty: string; kid?: string; n?: string; e?: string; alg?: string; use?: string }
export interface IdentityClaims { subject: string; email?: string; hostRoles: string[]; expiresAt: number }
export type TokenRefusal = 'MALFORMED' | 'ALGORITHM_NOT_ALLOWED' | 'UNKNOWN_KEY' | 'BAD_SIGNATURE' | 'EXPIRED' | 'NOT_YET_VALID' | 'WRONG_ISSUER' | 'WRONG_AUDIENCE' | 'MISSING_SUBJECT';

export const ALLOWED_ALGORITHM = 'RS256';
export const MAX_TOKEN_LENGTH = 8192;
export const CLOCK_SKEW_SECONDS = 60;
const B64URL = /^[A-Za-z0-9_-]+$/;

export interface ParsedToken { header: Record<string, unknown>; payload: Record<string, unknown>; signingInput: string; signature: Buffer }

const decode = (part: string): Record<string, unknown> | undefined => {
  try { const v: unknown = JSON.parse(Buffer.from(part, 'base64url').toString('utf8')); return typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : undefined; } catch { return undefined; }
};

/** Split a compact token into its parts without trusting anything in it yet. */
export function parseToken(token: unknown): ParsedToken | undefined {
  if (typeof token !== 'string' || token.length > MAX_TOKEN_LENGTH) return undefined;
  const parts = token.split('.');
  if (parts.length !== 3 || parts.some((p) => !B64URL.test(p))) return undefined;
  const header = decode(parts[0]);
  const payload = decode(parts[1]);
  return header && payload ? { header, payload, signingInput: `${parts[0]}.${parts[1]}`, signature: Buffer.from(parts[2], 'base64url') } : undefined;
}

/** True when the signature matches the key. Only an RSA key is accepted. */
export function signatureMatches(t: ParsedToken, jwk: Jwk): boolean {
  if (jwk.kty !== 'RSA') return false;
  try { return verify('RSA-SHA256', Buffer.from(t.signingInput), createPublicKey({ key: jwk as never, format: 'jwk' }), t.signature); } catch { return false; }
}

/** Check issuer, audience, subject and the times against an injected clock (seconds). Returns the claims or the reason. */
export function checkClaims(payload: Record<string, unknown>, expected: { issuer: string; audience: string }, nowSeconds: number): IdentityClaims | TokenRefusal {
  const aud = payload.aud;
  if (payload.iss !== expected.issuer) return 'WRONG_ISSUER';
  if (!(aud === expected.audience || (Array.isArray(aud) && aud.includes(expected.audience)))) return 'WRONG_AUDIENCE';
  if (typeof payload.exp !== 'number' || nowSeconds > payload.exp + CLOCK_SKEW_SECONDS) return 'EXPIRED';
  if (typeof payload.nbf === 'number' && nowSeconds + CLOCK_SKEW_SECONDS < payload.nbf) return 'NOT_YET_VALID';
  if (typeof payload.sub !== 'string' || payload.sub.length < 1 || payload.sub.length > 200) return 'MISSING_SUBJECT';
  const roles = Array.isArray(payload.roles) ? payload.roles.filter((r): r is string => typeof r === 'string' && r.length > 0 && r.length <= 80).slice(0, 50) : [];
  return { subject: payload.sub, email: typeof payload.email === 'string' && payload.email.length <= 254 ? payload.email : undefined, hostRoles: roles, expiresAt: payload.exp };
}
