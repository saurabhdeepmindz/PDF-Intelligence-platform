/**
 * @file    review-queue-request.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Reads the query of the review queue. In plain words: the filters by status and confidence, the page size and the place to continue from; anything else is refused with the field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/review/review-queue-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-004
 * @ac       AC-REV-16, AC-REV-17, AC-SEC-REV-02
 * @contract API-REV-01
 * @subtask  ST-REV01-004-BE-02
 */



import type { Problem } from '../insights/type-definitions';
import type { ReviewStatus } from '../repositories/document-reviews';

export const QUEUE_STATUSES: readonly ReviewStatus[] = ['open', 'in_progress', 'returned', 'approved'];
export const DEFAULT_QUEUE_PAGE = 25;
export const MAX_QUEUE_PAGE = 100;
export interface QueueCursor { at: Date; id: string }
export interface QueueQuery { status?: ReviewStatus; maxConfidence?: number; limit: number; cursor?: QueueCursor }
const FIELDS = ['status', 'confidence', 'limit', 'cursor'];
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];

export function encodeQueueCursor(c: QueueCursor): string { return Buffer.from(JSON.stringify({ t: c.at.toISOString(), id: c.id })).toString('base64url'); }

function decode(text: string): QueueCursor | undefined {
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(text)) return undefined;
  try {
    const o = JSON.parse(Buffer.from(text, 'base64url').toString('utf8')) as { t?: unknown; id?: unknown };
    const at = typeof o.t === 'string' ? new Date(o.t) : undefined;
    return at && !Number.isNaN(at.getTime()) && typeof o.id === 'string' && ID.test(o.id) ? { at, id: o.id } : undefined;
  } catch { return undefined; }
}

/** The query of the queue: status (open, in_progress, returned or approved), confidence (0 to 1; only reviews whose lowest confidence is at or below it), limit (1 to 100, default 25) and cursor (the value of meta.next_cursor). */
export function queueRequest(input: unknown): QueueQuery | Problem[] {
  const o = (input ?? {}) as Record<string, unknown>;
  if (typeof o !== 'object' || Array.isArray(o)) return bad('query', 'send the filters as a query');
  const extra = Object.keys(o).find((k) => !FIELDS.includes(k));
  if (extra) return bad(extra, 'this field is not part of the contract');
  const q: QueueQuery = { limit: DEFAULT_QUEUE_PAGE };
  const text = (k: string): string | undefined | null => { const v = o[k]; return v === undefined ? undefined : typeof v === 'string' && v.length > 0 && v.length <= 200 ? v : null; };
  const status = text('status');
  if (status === null) return bad('status', `use one of ${QUEUE_STATUSES.join(', ')}`);
  if (status !== undefined) { if (!(QUEUE_STATUSES as readonly string[]).includes(status)) return bad('status', `use one of ${QUEUE_STATUSES.join(', ')}`); q.status = status as ReviewStatus; }
  const conf = text('confidence');
  if (conf === null || (conf !== undefined && !/^(0(\.\d{1,3})?|1(\.0{1,3})?)$/.test(conf))) return bad('confidence', 'give a number from 0 to 1 (up to 3 decimals)');
  if (conf !== undefined) q.maxConfidence = Number(conf);
  const limit = text('limit');
  if (limit === null || (limit !== undefined && !/^[1-9]\d{0,2}$/.test(limit))) return bad('limit', `give a whole number from 1 to ${MAX_QUEUE_PAGE}`);
  if (limit !== undefined) { if (Number(limit) > MAX_QUEUE_PAGE) return bad('limit', `give a whole number from 1 to ${MAX_QUEUE_PAGE}`); q.limit = Number(limit); }
  const cursor = text('cursor');
  if (cursor === null) return bad('cursor', 'use the value of meta.next_cursor as it was given');
  if (cursor !== undefined) { const c = decode(cursor); if (!c) return bad('cursor', 'use the value of meta.next_cursor as it was given'); q.cursor = c; }
  return q;
}
