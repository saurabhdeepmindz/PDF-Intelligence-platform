/**
 * @file    list-model.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The rules of listing feedback. In plain words: which filters a list may carry, how the page cursor is made and read, and who may see which feedback. No I/O.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/list-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-008
 * @ac       AC-FBK-27, AC-SEC-TADM-25-01, AC-SEC-TADM-25-02, AC-SEC-TADM-25-03, AC-SEC-TADM-25-04, AC-SEC-TADM-25-05, AC-SEC-TADM-25-06
 * @contract API-FBK-02, API-FBK-03
 * @subtask  ST-FBK01-008-BE-05
 */


import { isObject, UUID, unknownKeys } from './problem';
import type { Problem } from './problem';
import { MANAGER_ROLES } from './problem';
import type { FeedbackItemRow } from './repositories/feedback-items';

export const DEFAULT_LIMIT = 50;
export const MAX_LIMIT = 100;
const KEY = /^[a-z][a-z0-9_]{1,39}$/;
const NODE = /^[A-Za-z0-9._:-]{1,100}$/;
const WHO = /^[A-Za-z0-9._:@-]{1,100}$/;
const CURSOR = /^[A-Za-z0-9_-]{1,300}$/;

export interface FeedbackFilter { documentId?: string; sectionId?: string; status?: string; type?: string; authorId?: string; from?: Date; to?: Date }
export interface FeedbackPageQuery { filter: FeedbackFilter; limit: number; cursor?: { at: Date; id: string } }

const day = (v: string): Date | undefined => (/^\d{4}-\d{2}-\d{2}(T[0-9:.]+(Z|[+-]\d{2}:\d{2}))?$/.test(v) && !Number.isNaN(Date.parse(v)) ? new Date(v) : undefined);

/** The filters, the page size and the cursor of a list, or the problems found. A date without a time means the whole day (from the start of it, to the end of it), in UTC. */
export function listQuery(query: unknown): FeedbackPageQuery | Problem[] {
  const q = query === undefined || query === null ? {} : query;
  if (!isObject(q)) return [{ field: '(query)', problem: 'must be a set of named values' }];
  const problems = unknownKeys(q, ['document_id', 'section_id', 'status', 'type', 'user', 'from', 'to', 'limit', 'cursor']);
  const filter: FeedbackFilter = {};
  const text = (name: string, ok: RegExp, help: string): string | undefined => {
    const v = q[name];
    if (v === undefined) return undefined;
    if (typeof v !== 'string' || !ok.test(v)) { problems.push({ field: name, problem: help }); return undefined; }
    return v;
  };
  const doc = text('document_id', UUID, 'must be the identifier of a document'); if (doc) filter.documentId = doc.toLowerCase();
  const section = text('section_id', NODE, 'must be the identifier of a section'); if (section) filter.sectionId = section;
  const status = text('status', KEY, 'must be the key of a status'); if (status) filter.status = status;
  const type = text('type', KEY, 'must be the key of a feedback type'); if (type) filter.type = type;
  const user = text('user', WHO, 'must be the identifier of a user'); if (user) filter.authorId = user;
  for (const [name, key] of [['from', 'from'], ['to', 'to']] as const) {
    const v = text(name, /^[0-9T:.Z+-]{10,32}$/, 'must be a date such as 2026-12-01');
    if (v === undefined) continue;
    const d = day(v);
    if (!d) problems.push({ field: name, problem: 'must be a date such as 2026-12-01' });
    else filter[key] = name === 'to' && v.length === 10 ? new Date(d.getTime() + 86_400_000 - 1) : d;
  }
  if (filter.from && filter.to && filter.from > filter.to) problems.push({ field: 'to', problem: 'must not be before from' });
  let limit = DEFAULT_LIMIT;
  if (q.limit !== undefined) {
    const n = typeof q.limit === 'string' && /^\d{1,3}$/.test(q.limit) ? Number(q.limit) : NaN;
    if (!Number.isInteger(n) || n < 1 || n > MAX_LIMIT) problems.push({ field: 'limit', problem: `must be a whole number from 1 to ${MAX_LIMIT}` }); else limit = n;
  }
  const cursor = text('cursor', CURSOR, 'is not valid');
  if (problems.length) return problems;
  return { filter, limit, ...(cursor ? { cursor: readCursor(cursor) } : {}) };
}

export const writeCursor = (r: Pick<FeedbackItemRow, 'createdAt' | 'id'>): string => Buffer.from(JSON.stringify({ at: r.createdAt.toISOString(), id: r.id })).toString('base64url');

/** The place a list goes on from; a cursor that was not made here is refused as not valid. */
export function readCursor(text: string): { at: Date; id: string } {
  try {
    const c = JSON.parse(Buffer.from(text, 'base64url').toString('utf8')) as { at?: unknown; id?: unknown };
    if (typeof c.at === 'string' && typeof c.id === 'string' && UUID.test(c.id) && !Number.isNaN(Date.parse(c.at))) return { at: new Date(c.at), id: c.id.toLowerCase() };
  } catch { /* falls through to the refusal */ }
  throw new Error('CURSOR_INVALID');
}

/** Who may see a piece of feedback: the roles that manage feedback see all of the tenant's; any other reader sees what they wrote themselves. The rule of each document (US-FBK01-007) narrows this. */
export const mayRead = (role: string, userId: string, row: Pick<FeedbackItemRow, 'authorId'>): boolean => MANAGER_ROLES.has(role) || row.authorId === userId;
