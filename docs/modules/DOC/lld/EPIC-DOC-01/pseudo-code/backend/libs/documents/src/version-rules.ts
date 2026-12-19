/**
 * @file    version-rules.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The rules of document versions. In plain words: the identifier of a document, the number of a version and the page size are checked, and the cursor that continues a list is checked too.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/version-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-005
 * @ac       AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 * @contract API-DOC-12, API-DOC-13, API-DOC-14
 * @subtask  ST-DOC01-005-BE-02
 */


import type { FieldRule } from '@pdf/security';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const VERSION_PAGE = 25;
export const MAX_VERSION_PAGE = 100;

export const VERSION_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  list: { limit: { type: 'int', min: 1, max: MAX_VERSION_PAGE, optional: true }, cursor: { type: 'string', min: 1, max: 100, optional: true } },
  path: { document_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
  one: { document_id: { type: 'string', min: 36, max: 36, pattern: UUID }, version_id: { type: 'string', min: 1, max: 6, pattern: /^[1-9][0-9]{0,5}$/ } },
};

/** The text that continues a list: the number of the last version read. */
export const encodeVersionCursor = (version: number): string => Buffer.from(JSON.stringify({ v: version })).toString('base64url');

/** Reads the cursor back; one that is damaged or invented is refused. */
export function decodeVersionCursor(text: string): number {
  try {
    const c = JSON.parse(Buffer.from(text, 'base64url').toString('utf8')) as { v?: unknown };
    if (Number.isInteger(c.v) && (c.v as number) >= 1 && (c.v as number) <= 999999) return c.v as number;
  } catch { /* falls through to the refusal */ }
  throw new Error('CURSOR_INVALID');
}
