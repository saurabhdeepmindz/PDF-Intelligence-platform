/**
 * @file    licence-rules.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Rules of licences. In plain words: what a licence key says (features, volume, dates), how it is checked on the installation with no connection to the internet, and what state a licence is in as its date comes near.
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


import { createHash, createPublicKey, verify } from 'node:crypto';
import type { FieldRule } from '@pdf/security';
import { FEATURES, LIMIT_KEYS } from './plan-rules';
import type { Feature, Limits } from './plan-rules';

export const KEY_PREFIX = 'PDFI1';
export const MAX_KEY_LENGTH = 4000;
/** {blue}Suggested: administrators are warned from 30 days before a licence expires.{/blue} */
export const WARN_DAYS = 30;
export const DEFAULT_LICENCE_PAGE = 25;
export const MAX_LICENCE_PAGE = 100;
export type LicenceState = 'valid' | 'expiring' | 'expired';
export type LicenceMode = 'none' | 'normal' | 'warning' | 'read_only';
export interface LicencePayload { customer: string; features: Feature[]; limits: Limits; issuedAt: Date; expiresAt: Date }
export type KeyCheck = { ok: true; payload: LicencePayload } | { ok: false; reason: 'format' | 'signature' | 'content' | 'unavailable' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const LICENCE_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  list: { limit: { type: 'int', min: 1, max: MAX_LICENCE_PAGE, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true } },
  id: { licence_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  activate: { licence_key: { type: 'string', min: 20, max: MAX_KEY_LENGTH, pattern: /^PDFI1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/ } },
};

/** A licence key is stored only as this digest, so the key is never kept or shown again. */
export const digestOf = (key: string): string => createHash('sha256').update(key).digest('hex');

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const date = (v: unknown): Date | undefined => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v) && !Number.isNaN(Date.parse(v)) ? new Date(v) : undefined);

function contentOf(raw: unknown): LicencePayload | undefined {
  if (!isObject(raw) || raw.v !== 1) return undefined;
  const { customer, features, limits } = raw;
  const issuedAt = date(raw.issued_at);
  const expiresAt = date(raw.expires_at);
  if (typeof customer !== 'string' || customer.length < 1 || customer.length > 80 || !issuedAt || !expiresAt || expiresAt <= issuedAt) return undefined;
  if (!Array.isArray(features) || features.some((f) => !(FEATURES as readonly string[]).includes(f as string)) || new Set(features).size !== features.length) return undefined;
  if (!isObject(limits)) return undefined;
  const out: Limits = {};
  for (const [k, n] of Object.entries(limits)) {
    if (!(LIMIT_KEYS as readonly string[]).includes(k) || typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > 1_000_000_000) return undefined;
    out[k as keyof Limits] = n;
  }
  return { customer, features: features as Feature[], limits: out, issuedAt, expiresAt };
}

/**
 * FR-185.1 and FR-185.4: check a licence key on this installation.
 * In plain words: the key is `PDFI1.<what it allows>.<signature>`; the signature is checked against the public key of the solution provider kept on the installation, so no connection to the internet is needed.
 */
export function checkKey(key: string, publicKeyPem: string | undefined): KeyCheck {
  if (!publicKeyPem) return { ok: false, reason: 'unavailable' };
  const parts = key.split('.');
  if (parts.length !== 3 || parts[0] !== KEY_PREFIX) return { ok: false, reason: 'format' };
  let valid = false;
  try {
    valid = verify(null, Buffer.from(parts[1], 'ascii'), createPublicKey(publicKeyPem), Buffer.from(parts[2], 'base64url'));
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
  if (!valid) return { ok: false, reason: 'signature' };
  let raw: unknown;
  try { raw = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')); } catch { return { ok: false, reason: 'content' }; }
  const payload = contentOf(raw);
  return payload ? { ok: true, payload } : { ok: false, reason: 'content' };
}

const DAY = 86_400_000;
/** FR-185.2: valid, expiring (within the warning days) or expired. */
export function stateOf(expiresAt: Date, now: Date): LicenceState {
  if (expiresAt.getTime() <= now.getTime()) return 'expired';
  return expiresAt.getTime() - now.getTime() <= WARN_DAYS * DAY ? 'expiring' : 'valid';
}
export const daysLeft = (expiresAt: Date, now: Date): number => Math.ceil((expiresAt.getTime() - now.getTime()) / DAY);

/** FR-185.3: what the installation does. After expiry it serves the existing documents read-only and says so. */
export function modeOf(expiries: readonly Date[], now: Date): { mode: LicenceMode; message: string; expiresAt?: Date } {
  if (expiries.length === 0) return { mode: 'none', message: 'No licence is activated.' };
  const latest = expiries.reduce((a, b) => (a > b ? a : b));
  const s = stateOf(latest, now);
  if (s === 'expired') return { mode: 'read_only', expiresAt: latest, message: 'The licence has expired. Existing documents can still be read; new work is not accepted until a new licence is activated.' };
  if (s === 'expiring') return { mode: 'warning', expiresAt: latest, message: `The licence expires in ${daysLeft(latest, now)} days. Activate a new licence before then.` };
  return { mode: 'normal', expiresAt: latest, message: 'The licence is valid.' };
}
