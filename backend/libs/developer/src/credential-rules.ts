/**
 * @file    credential-rules.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Rules of API keys and OAuth clients. In plain words: which fields a request takes, how a key id and a secret are made, what a key may be limited to, how long it may live, and how many a tenant may keep.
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


import { randomBytes } from 'node:crypto';
import type { FieldProblem, FieldRule } from '@pdf/security';

export const MAX_KEYS_PER_TENANT = 20;
export const MAX_CLIENTS_PER_TENANT = 20;
export const MAX_KEY_LIFETIME_DAYS = 730;
export const DEFAULT_CREDENTIAL_PAGE = 25;
export const MAX_CREDENTIAL_PAGE = 100;
/** What an OAuth client may ask for. {blue}Suggested list; the owner to confirm.{/blue} */
export const OAUTH_SCOPES = ['documents:read', 'documents:write', 'jobs:read', 'pipelines:run', 'search:read', 'reviews:read', 'reviews:write'] as const;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NAME = /^[\p{L}\p{N} _.\-()]{2,80}$/u;
const IDENT = /^[A-Za-z0-9_.-]{8,80}$/;
const OPERATION = /^[A-Za-z0-9_.:-]{1,100}$/;
const WHEN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?Z$/;
const REDIRECT = /^(https:\/\/[A-Za-z0-9.-]+(:\d{1,5})?(\/[^\s#]*)?|http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?(\/[^\s#]*)?)$/;

const PAGE: Readonly<Record<string, FieldRule>> = {
  limit: { type: 'int', min: 1, max: MAX_CREDENTIAL_PAGE, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true },
  tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
};
export const CREDENTIAL_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  list: PAGE,
  createKey: { name: { type: 'string', min: 2, max: 80, pattern: NAME }, expires_at: { type: 'string', min: 20, max: 24, pattern: WHEN, optional: true } },
  createClient: { name: { type: 'string', min: 2, max: 80, pattern: NAME } },
  keyPath: { key_id: { type: 'string', min: 8, max: 80, pattern: IDENT } },
  clientPath: { client_id: { type: 'string', min: 8, max: 80, pattern: IDENT } },
};

/** FR-187.5: a key id (public) and a secret (shown once). The prefixes only tell a person which is which. */
export const newKeyId = (): string => 'key_' + randomBytes(9).toString('hex');
export const newClientId = (): string => 'cli_' + randomBytes(9).toString('hex');
export const newSecret = (): string => 'sec_' + randomBytes(32).toString('base64url');

const problem = (field: string, text: string): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem: text } as FieldProblem] }); };

/** A list of text values (the contract allows lists in the body; the shared validator reads single values, so lists are read here). */
export function checkList(v: unknown, field: string, o: { min: number; max: number; ok: (s: string) => boolean; what: string }): string[] {
  if (v === undefined && o.min === 0) return [];
  if (!Array.isArray(v) || v.length < o.min || v.length > o.max) return problem(field, `must be a list of ${o.min} to ${o.max} items`);
  const seen = new Set<string>();
  v.forEach((x, i) => {
    if (typeof x !== 'string' || !o.ok(x)) problem(`${field}.${i}`, o.what);
    if (seen.has(x as string)) problem(`${field}.${i}`, 'must not repeat');
    seen.add(x as string);
  });
  return v as string[];
}
export const checkOperations = (v: unknown): string[] => checkList(v, 'allowed_operations', { min: 0, max: 30, ok: (s) => OPERATION.test(s), what: 'must be an operation name' });
export const checkRedirects = (v: unknown): string[] => checkList(v, 'redirect_uris', { min: 1, max: 5, ok: (s) => REDIRECT.test(s) && s.length <= 300, what: 'must be an https address (http only for localhost)' });
export const checkScopes = (v: unknown): string[] => checkList(v, 'scopes', { min: 1, max: OAUTH_SCOPES.length, ok: (s) => (OAUTH_SCOPES as readonly string[]).includes(s), what: 'must be a scope the platform offers' });

/** FR-187.2: a key may live at most two years and must end in the future. */
export function checkExpiry(v: string | undefined, now: Date): Date | undefined {
  if (v === undefined) return undefined;
  const at = new Date(v);
  if (Number.isNaN(at.getTime()) || at.getTime() <= now.getTime()) return problem('expires_at', 'must be a time in the future');
  if (at.getTime() > now.getTime() + MAX_KEY_LIFETIME_DAYS * 86_400_000) return problem('expires_at', `must be within ${MAX_KEY_LIFETIME_DAYS} days`);
  return at;
}

export type KeyStatus = 'active' | 'expired' | 'revoked';
export const statusOf = (k: { revokedAt?: Date; expiresAt?: Date }, now: Date): KeyStatus => (k.revokedAt ? 'revoked' : k.expiresAt && k.expiresAt.getTime() <= now.getTime() ? 'expired' : 'active');
