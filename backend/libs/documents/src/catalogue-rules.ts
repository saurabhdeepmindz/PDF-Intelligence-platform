/**
 * @file    catalogue-rules.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The rules of the document catalogue. In plain words: the list can be filtered by status, tag and search text, sorted and read in pages of at most 100; the cursor that continues a list is checked and tied to the sort; the identifier of one document is checked.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/catalogue-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-004
 * @ac       AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-06, API-DOC-07
 * @subtask  ST-DOC01-004-BE-01
 */


import type { FieldRule } from '@pdf/security';
import { DOCUMENT_STATUSES } from './document-rules';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const DEFAULT_PAGE = 25;
export const MAX_PAGE = 100;
/** The sorts of the list: the column and the direction. The identifier breaks ties so that a page never repeats or skips a row. */
export const SORTS = {
  '-created_at': { field: 'createdAt', dir: 'desc' }, created_at: { field: 'createdAt', dir: 'asc' },
  title: { field: 'title', dir: 'asc' }, '-title': { field: 'title', dir: 'desc' },
  '-size_bytes': { field: 'sizeBytes', dir: 'desc' }, size_bytes: { field: 'sizeBytes', dir: 'asc' },
} as const;
export type SortName = keyof typeof SORTS;
export type SortField = (typeof SORTS)[SortName]['field'];

export const CATALOGUE_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  list: {
    limit: { type: 'int', min: 1, max: MAX_PAGE, optional: true }, cursor: { type: 'string', min: 1, max: 300, optional: true },
    status: { type: 'enum', values: DOCUMENT_STATUSES, optional: true }, tag: { type: 'string', min: 1, max: 50, optional: true },
    q: { type: 'string', min: 1, max: 100, optional: true }, sort: { type: 'enum', values: Object.keys(SORTS), optional: true },
  },
  path: { document_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
};

export interface CatalogueCursor { v: string | number; id: string }
export interface CatalogueQuery { limit: number; cursor?: CatalogueCursor; status?: string; tag?: string; q?: string; sort: SortName }

/** The text that continues a list: the sort, the last value and the last identifier. */
export function encodeCursor(sort: SortName, v: string | number, id: string): string {
  return Buffer.from(JSON.stringify({ s: sort, v, id })).toString('base64url');
}

/** Reads the cursor back; one made for another sort, damaged or invented is refused. */
export function decodeCursor(text: string, sort: SortName): CatalogueCursor {
  try {
    const c = JSON.parse(Buffer.from(text, 'base64url').toString('utf8')) as { s?: unknown; v?: unknown; id?: unknown };
    const ok = c.s === sort && typeof c.id === 'string' && UUID.test(c.id) && (SORTS[sort].field === 'sizeBytes' ? Number.isInteger(c.v) : typeof c.v === 'string' && (SORTS[sort].field !== 'createdAt' || !Number.isNaN(Date.parse(c.v))));
    if (ok) return { v: c.v as string | number, id: c.id as string };
  } catch { /* falls through to the refusal */ }
  throw new Error('CURSOR_INVALID');
}
