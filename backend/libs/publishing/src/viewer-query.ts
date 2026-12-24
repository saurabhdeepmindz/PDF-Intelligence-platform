/**
 * @file    viewer-query.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Reads who is reading. In plain words: the consuming application says which roles and groups the reader has, as two lists of names in the request; the names are checked like the names of an audience, and nothing else may be sent.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/viewer-query.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-003
 * @ac       AC-PUB-10, AC-PUB-11, AC-PUB-12, AC-PUB-13, AC-PUB-14, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-14
 * @subtask  ST-PUB01-003-BE-01
 */


import { MAX_NAME, MAX_NAMES, NAME } from './audience-request';
import type { Problem } from './audience-request';
import type { Reader } from './audience-policy';

const KEYS = new Set(['reader_roles', 'reader_groups']);

function list(field: string, v: string | undefined): string[] | Problem {
  if (v === undefined || v === '') return [];
  const names = v.split(',').map((n) => n.trim());
  if (names.length > MAX_NAMES) return { field, problem: `give up to ${MAX_NAMES} names` };
  if (names.some((n) => n.length === 0 || n.length > MAX_NAME || !NAME.test(n))) return { field, problem: `every name must be 1 to ${MAX_NAME} characters: letters, digits, spaces and . _ : / @ -` };
  return [...new Set(names)];
}

/** The reader of a request (`reader_roles` and `reader_groups`, names joined by commas), or the problems found; an unknown key is a problem. */
export function viewerQuery(query: unknown): Reader | Problem[] {
  const q = typeof query === 'object' && query !== null && !Array.isArray(query) ? (query as Record<string, unknown>) : {};
  const problems: Problem[] = Object.keys(q).filter((k) => !KEYS.has(k)).map((field) => ({ field, problem: 'is not a field of this request' }));
  for (const k of KEYS) if (q[k] !== undefined && typeof q[k] !== 'string') problems.push({ field: k, problem: 'must be text' });
  if (problems.length) return problems;
  const roles = list('reader_roles', q.reader_roles as string | undefined);
  const groups = list('reader_groups', q.reader_groups as string | undefined);
  const bad = [roles, groups].filter((x): x is Problem => !Array.isArray(x));
  if (bad.length) return bad;
  return { roles: roles as string[], groups: groups as string[] };
}
