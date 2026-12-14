/**
 * @file    secure-link-rules.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The rules of secure links. In plain words: a link carries one document, one purpose and an end time, is signed so any change shows, and is read back only with a key of the platform.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/secure-link-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-013
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-02
 */

import { createHmac, timingSafeEqual } from 'node:crypto';
import type { FieldRule } from '@pdf/security';
import type { KeyRing } from './services/encryption.rules';

export const DEFAULT_LINK_MINUTES = 15;
export const MAX_LINK_MINUTES = 1440;
export const LINK_PURPOSES = ['download', 'preview'] as const;
export type LinkPurpose = (typeof LINK_PURPOSES)[number];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** POST body of API-DOC-34. */
export const LINK_FIELD_RULES: Readonly<Record<string, FieldRule>> = {
  purpose: { type: 'enum', values: LINK_PURPOSES },
  expires_in_minutes: { type: 'int', min: 1, max: MAX_LINK_MINUTES, optional: true },
};
export const LINK_PATH_RULES: Readonly<Record<string, FieldRule>> = { document_id: { type: 'string', min: 36, max: 36, pattern: UUID } };
export const LINK_TOKEN_RULES: Readonly<Record<string, FieldRule>> = { link_token: { type: 'string', min: 20, max: 700, pattern: /^[A-Za-z0-9_.-]+$/ } };

export interface LinkPayload { l: string; t: string; d: string; p: LinkPurpose; e: number }
const b64 = (o: unknown): string => Buffer.from(JSON.stringify(o)).toString('base64url');
const mac = (ring: KeyRing, kid: string, text: string): Buffer | undefined => ring.get(kid)?.use((m) => createHmac('sha256', m).update(text).digest());

/** Sign a link: `v1.<key id>.<payload>.<signature>`; the active key signs. */
export function signLink(ring: KeyRing, payload: LinkPayload): string {
  const body = `v1.${ring.activeId}.${b64(payload)}`;
  return `${body}.${(mac(ring, ring.activeId, body) as Buffer).toString('base64url')}`;
}

/** Read a link back. Any change, an unknown key or a bad form gives `ALTERED`; the end time is checked by the caller with its own clock. */
export function readLink(ring: KeyRing, token: string): LinkPayload | 'ALTERED' {
  const parts = token.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return 'ALTERED';
  const want = mac(ring, parts[1], parts.slice(0, 3).join('.'));
  const got = Buffer.from(parts[3], 'base64url');
  if (!want || got.length !== want.length || !timingSafeEqual(got, want)) return 'ALTERED';
  try {
    const p = JSON.parse(Buffer.from(parts[2], 'base64url').toString('utf8')) as LinkPayload;
    const ok = [p.l, p.t, p.d].every((x) => typeof x === 'string' && UUID.test(x)) && (LINK_PURPOSES as readonly string[]).includes(p.p) && Number.isInteger(p.e);
    return ok ? p : 'ALTERED';
  } catch { return 'ALTERED'; }
}
