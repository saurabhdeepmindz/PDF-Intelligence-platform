/**
 * @file    storage-backend-rules.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The rules of the storage backends. In plain words: the five kinds of storage, the settings each kind needs, what a change may carry, and the cursor that continues a list; a secret is only ever written, never shown.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/storage-backend-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-010
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @subtask  ST-DOC01-010-BE-02
 */


import type { FieldRule, RequestValidator } from '@pdf/security';

export const BACKEND_KINDS = ['local', 'nfs', 's3', 'azure', 'gcs'] as const;
export type BackendKind = (typeof BACKEND_KINDS)[number];
export const BACKEND_PAGE = 25;
export const MAX_BACKEND_PAGE = 100;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NAME = /^[A-Za-z0-9][A-Za-z0-9 ._()-]{1,58}[A-Za-z0-9)]$/;
const FOLDER = /^(?:[A-Za-z]:)?[\\/][A-Za-z0-9._ ~\\/:-]{0,298}$/;
const BUCKET = /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/;

/** The settings each kind keeps (no secrets). The local disk follows the folder the deployment is started with, so it has none. */
export const SETTING_RULES: Readonly<Record<BackendKind, Readonly<Record<string, FieldRule>>>> = {
  local: {},
  nfs: { path: { type: 'string', min: 2, max: 300, pattern: FOLDER } },
  s3: { endpoint: { type: 'string', min: 8, max: 300, pattern: /^https:\/\/[A-Za-z0-9.-]{1,253}(:[0-9]{2,5})?$/, optional: true }, region: { type: 'string', min: 2, max: 40, pattern: /^[a-z0-9-]+$/ }, bucket: { type: 'string', min: 3, max: 63, pattern: BUCKET }, path_style: { type: 'bool', optional: true } },
  azure: { account: { type: 'string', min: 3, max: 24, pattern: /^[a-z0-9]+$/ }, container: { type: 'string', min: 3, max: 63, pattern: /^[a-z0-9-]+$/ } },
  gcs: { bucket: { type: 'string', min: 3, max: 63, pattern: BUCKET }, project: { type: 'string', min: 6, max: 30, pattern: /^[a-z][a-z0-9-]+$/ } },
};

export const BACKEND_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  path: { backend_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  list: { limit: { type: 'int', min: 1, max: MAX_BACKEND_PAGE, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true } },
  change: {
    name: { type: 'string', min: 3, max: 60, pattern: NAME, optional: true }, enabled: { type: 'bool', optional: true }, active: { type: 'bool', optional: true },
    secret: { type: 'string', min: 8, max: 4096, pattern: /^[\x20-\x7e\r\n\t]+$/, optional: true },
  },
};

export interface BackendChange { name?: string; enabled?: boolean; active?: boolean; secret?: string; settings?: Record<string, unknown> }

const problem = (field: string, text: string): Error => Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem: text }] });

/** Checks a change: only the fields of the contract, the settings of this kind, a secret that is plain text, and at least one thing to change. */
export function checkBackendChange(validator: RequestValidator, kind: BackendKind, input: unknown): BackendChange {
  const body = (input && typeof input === 'object' && !Array.isArray(input) ? input : undefined) as Record<string, unknown> | undefined;
  if (!body) throw problem('(body)', 'must be an object');
  const { settings, ...rest } = body;
  const out = validator.validate(BACKEND_RULES.change, rest) as BackendChange;
  if (settings !== undefined) {
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) throw problem('settings', 'must be an object');
    out.settings = validator.validate(SETTING_RULES[kind], settings) as Record<string, unknown>;
    if (kind === 'nfs' && /(^|[\\/])\.\.([\\/]|$)/.test(String(out.settings.path))) throw problem('path', 'must not climb out of the folder with ..');
  }
  if (Object.keys(out).length === 0) throw problem('(body)', 'names nothing to change');
  return out;
}

export const encodeBackendCursor = (name: string, id: string): string => Buffer.from(JSON.stringify([name, id])).toString('base64url');
export function decodeBackendCursor(cursor: string): { name: string; id: string } {
  const v = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown;
  if (!Array.isArray(v) || typeof v[0] !== 'string' || typeof v[1] !== 'string' || !UUID.test(v[1])) throw new Error('CURSOR_INVALID');
  return { name: v[0], id: v[1] };
}
