/**
 * @file    security-settings-rules.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The rules of the sign-in settings of a tenant. In plain words: which fields exist, what an outside address may look like (secure address, no machine addresses, no inside names) and the defaults.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/security-settings-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-01 to AC-SEC-PADM-08-07, AC-SEC-TADM-08-01 to AC-SEC-TADM-08-07
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @subtask  ST-IDN01-008-BE-02
 */

import type { FieldRule } from '@pdf/security';

export interface SecuritySettings {
  ssoMethod: 'none' | 'oidc';
  issuer?: string;
  audience?: string;
  jwksUri?: string;
  accessTokenMinutes: number;
  sessionMaxHours: number;
  /** Networks allowed to reach the platform; empty means no restriction (US-IDN01-014). */
  allowedNetworks: string[];
}
export const DEFAULT_SETTINGS: SecuritySettings = { ssoMethod: 'none', accessTokenMinutes: 15, sessionMaxHours: 8, allowedNetworks: [] };

const SECURE_URL = /^https:\/\/[A-Za-z0-9][A-Za-z0-9.-]{0,150}(\/[A-Za-z0-9._~%!$&'()*+,;=:@/-]{0,200})?$/;
const INSIDE_NAME = /(^|\.)(localhost|local|internal|intranet|lan|home|corp)$/i;
const IP_LITERAL = /^\d{1,3}(\.\d{1,3}){3}$/;

/** PUT body (all fields optional: only what is sent changes). */
export const SETTINGS_FIELD_RULES: Readonly<Record<string, FieldRule>> = {
  sso_method: { type: 'enum', values: ['none', 'oidc'], optional: true },
  issuer: { type: 'string', min: 12, max: 200, pattern: SECURE_URL, optional: true },
  audience: { type: 'string', min: 3, max: 200, pattern: /^[A-Za-z0-9._:/@-]+$/, optional: true },
  jwks_uri: { type: 'string', min: 12, max: 200, pattern: SECURE_URL, optional: true },
  access_token_minutes: { type: 'int', min: 5, max: 60, optional: true },
  session_max_hours: { type: 'int', min: 1, max: 24, optional: true },
  confirm_lockout: { type: 'bool', optional: true },
};

/** An outside address must be secure (https), name a public host (no machine address, no inside name) and carry no password or port. */
export function addressProblem(value: string): string | undefined {
  let host: string;
  try { const u = new URL(value); if (u.username || u.password || u.port || u.hash) return 'is not an allowed address'; host = u.hostname; } catch { return 'is not a valid address'; }
  if (IP_LITERAL.test(host) || host.includes(':') || !host.includes('.') || INSIDE_NAME.test(host)) return 'must name a public host';
  return undefined;
}

/** Problems of the settings as they would stand after the change: a sign-in method needs its issuer, audience and key address. */
export function consistencyProblems(s: SecuritySettings): { field: string; problem: string }[] {
  if (s.ssoMethod === 'none') return [];
  return (['issuer', 'audience', 'jwksUri'] as const).filter((k) => !s[k]).map((k) => ({ field: k === 'jwksUri' ? 'jwks_uri' : k, problem: 'is required when sign-in is switched on' }));
}
