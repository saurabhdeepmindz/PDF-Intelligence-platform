/**
 * @file    history-request.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Reads the query of the change history. In plain words: how many entries to give and where to continue; anything else is refused with the field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/review/history-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-006
 * @ac       AC-REV-28, AC-SEC-REV-02
 * @contract API-REV-06, API-REV-04
 * @subtask  ST-REV01-006-BE-02
 */



import type { Problem } from '../insights/type-definitions';

export const DEFAULT_HISTORY_PAGE = 25;
export const MAX_HISTORY_PAGE = 100;
export interface HistoryQuery { limit: number; before?: number }
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];

export const encodeHistoryCursor = (seq: number): string => Buffer.from(JSON.stringify({ s: seq })).toString('base64url');
function decode(text: string): number | undefined {
  if (!/^[A-Za-z0-9_-]{1,60}$/.test(text)) return undefined;
  try {
    const s = (JSON.parse(Buffer.from(text, 'base64url').toString('utf8')) as { s?: unknown }).s;
    return typeof s === 'number' && Number.isInteger(s) && s >= 1 && s <= 1000000 ? s : undefined;
  } catch { return undefined; }
}

/** The query of the history: limit (1 to 100, default 25) and cursor (the value of meta.next_cursor). */
export function historyRequest(input: unknown): HistoryQuery | Problem[] {
  const o = (input ?? {}) as Record<string, unknown>;
  if (typeof o !== 'object' || Array.isArray(o)) return bad('query', 'send the filters as a query');
  const extra = Object.keys(o).find((k) => k !== 'limit' && k !== 'cursor');
  if (extra) return bad(extra, 'this field is not part of the contract');
  const q: HistoryQuery = { limit: DEFAULT_HISTORY_PAGE };
  if (o.limit !== undefined) {
    if (typeof o.limit !== 'string' || !/^[1-9]\d{0,2}$/.test(o.limit) || Number(o.limit) > MAX_HISTORY_PAGE) return bad('limit', `give a whole number from 1 to ${MAX_HISTORY_PAGE}`);
    q.limit = Number(o.limit);
  }
  if (o.cursor !== undefined) {
    const c = typeof o.cursor === 'string' ? decode(o.cursor) : undefined;
    if (c === undefined) return bad('cursor', 'use the value of meta.next_cursor as it was given');
    q.before = c;
  }
  return q;
}
