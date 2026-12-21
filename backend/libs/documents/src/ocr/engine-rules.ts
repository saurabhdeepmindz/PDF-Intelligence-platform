/**
 * @file    engine-rules.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The rules of the engine routes. In plain words: the identifier of an engine, the page of a list, the fields a change may carry (name, on or off, make it the default, key, settings of its kind) and the code a tenant or a request uses to name an engine.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/engine-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-008
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @subtask  ST-OCR01-008-BE-02
 */


import type { FieldRule, RequestValidator } from '@pdf/security';

export const ENGINE_KINDS = ['offline', 'cloud'] as const;
export type EngineKind = (typeof ENGINE_KINDS)[number];
export const ENGINE_PAGE = 25;
export const MAX_ENGINE_PAGE = 100;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NAME = /^[A-Za-z0-9][A-Za-z0-9 ._()-]{1,58}[A-Za-z0-9)]$/;
/** The code of an engine as a tenant setting or a request names it; `default` means the engine the platform has chosen. */
export const ENGINE_CODE = /^(default|[a-z0-9][a-z0-9-]{0,38}[a-z0-9])$/;
export const ENGINE_QUERY: Readonly<Record<string, FieldRule>> = { engine: { type: 'string', min: 1, max: 40, pattern: ENGINE_CODE, optional: true } };

/** The settings each kind keeps (no key): an offline engine has none, a cloud engine has the address it is called at. */
export const ENGINE_SETTING_RULES: Readonly<Record<EngineKind, Readonly<Record<string, FieldRule>>>> = {
  offline: {},
  cloud: { endpoint: { type: 'string', min: 8, max: 300, pattern: /^https:\/\/[A-Za-z0-9.-]{1,253}(:[0-9]{2,5})?(\/[A-Za-z0-9._~/-]{0,200})?$/ } },
};

export const ENGINE_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  path: { engine_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  list: { limit: { type: 'int', min: 1, max: MAX_ENGINE_PAGE, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true } },
  change: {
    name: { type: 'string', min: 3, max: 60, pattern: NAME, optional: true }, enabled: { type: 'bool', optional: true }, default: { type: 'bool', optional: true },
    secret: { type: 'string', min: 8, max: 4096, pattern: /^[\x20-\x7e\r\n\t]+$/, optional: true },
  },
};

export interface EngineChange { name?: string; enabled?: boolean; default?: boolean; secret?: string; settings?: Record<string, unknown> }
const problem = (field: string, text: string): Error => Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem: text }] });

/** Checks a change: only the fields of the contract, the settings of this kind, a key that is plain text, and at least one thing to change. */
export function checkEngineChange(validator: RequestValidator, kind: EngineKind, input: unknown): EngineChange {
  const body = (input && typeof input === 'object' && !Array.isArray(input) ? input : undefined) as Record<string, unknown> | undefined;
  if (!body) throw problem('(body)', 'must be an object');
  const { settings, ...rest } = body;
  const out = validator.validate(ENGINE_RULES.change, rest) as EngineChange;
  if (out.secret !== undefined && kind === 'offline') throw problem('secret', 'an offline engine has no key');
  if (settings !== undefined) {
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) throw problem('settings', 'must be an object');
    out.settings = validator.validate(ENGINE_SETTING_RULES[kind], settings) as Record<string, unknown>;
  }
  if (Object.keys(out).length === 0) throw problem('(body)', 'names nothing to change');
  return out;
}

export const encodeEngineCursor = (name: string, id: string): string => Buffer.from(JSON.stringify([name, id])).toString('base64url');
export function decodeEngineCursor(cursor: string): { name: string; id: string } {
  const v = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown;
  if (!Array.isArray(v) || typeof v[0] !== 'string' || typeof v[1] !== 'string' || !UUID.test(v[1])) throw new Error('CURSOR_INVALID');
  return { name: v[0], id: v[1] };
}
