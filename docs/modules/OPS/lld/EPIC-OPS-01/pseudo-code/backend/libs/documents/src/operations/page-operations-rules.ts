/**
 * @file    page-operations-rules.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The rules of page operations. In plain words: the steps a caller may send (rotate, delete, extract, reorder, crop, insert), how each is checked, and how the page count is followed step by step so the answer can say how many pages the result will have and a step that does not fit is named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/operations/page-operations-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-002
 * @ac       AC-OPS-05, AC-OPS-06, AC-OPS-07, AC-OPS-08, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-20
 * @subtask  ST-OPS01-002-BE-01
 */


import type { FieldProblem } from '@pdf/security';
import { RANGE, fail, resolveRanges } from './merge-split-rules';

export const MAX_STEPS = 20;
export const MAX_PAGES = 10000;
export const MAX_POINTS = 2000;
export const DEGREES = [90, 180, 270] as const;
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export interface Box { left: number; top: number; right: number; bottom: number }
export type PageStep =
  | { action: 'rotate'; pages?: string[]; degrees: 90 | 180 | 270 }
  | { action: 'delete'; pages: string[] }
  | { action: 'extract'; pages: string[] }
  | { action: 'reorder'; order: number[] }
  | { action: 'crop'; pages?: string[]; box: Box }
  | { action: 'insert'; documentId: string; pages?: string[]; after: number };

const KEYS: Readonly<Record<string, readonly string[]>> = {
  rotate: ['action', 'pages', 'degrees'], delete: ['action', 'pages'], extract: ['action', 'pages'], reorder: ['action', 'order'],
  crop: ['action', 'pages', 'left', 'top', 'right', 'bottom'], insert: ['action', 'document_id', 'pages', 'after_page'],
};
const isInt = (x: unknown, min: number, max: number): x is number => typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max;

function pageList(v: unknown, at: string, p: FieldProblem[], needed: boolean): string[] | undefined {
  if (v === undefined) { if (needed) p.push({ field: `${at}.pages`, problem: 'is needed' }); return undefined; }
  if (!Array.isArray(v) || v.length < 1 || v.length > 100) { p.push({ field: `${at}.pages`, problem: 'must be a list of 1 to 100 page ranges' }); return undefined; }
  v.forEach((x, i) => { if (typeof x !== 'string' || !RANGE.test(x)) p.push({ field: `${at}.pages[${i}]`, problem: 'is not a page range (for example 3, 2-5 or 7-)' }); });
  return v as string[];
}

/** Checks the shape of one step; returns it or undefined, adding every problem found. */
function checkStep(raw: unknown, i: number, p: FieldProblem[]): PageStep | undefined {
  const at = `steps[${i}]`;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { p.push({ field: at, problem: 'must be an object' }); return undefined; }
  const s = raw as Record<string, unknown>;
  const action = s.action;
  if (typeof action !== 'string' || !(action in KEYS)) { p.push({ field: `${at}.action`, problem: 'must be one of rotate, delete, extract, reorder, crop, insert' }); return undefined; }
  const before = p.length;
  for (const k of Object.keys(s)) if (!KEYS[action].includes(k)) p.push({ field: `${at}.${k}`, problem: `is not used by ${action}` });
  if (action === 'rotate') {
    const pages = pageList(s.pages, at, p, false);
    if (!DEGREES.includes(s.degrees as never)) p.push({ field: `${at}.degrees`, problem: 'must be 90, 180 or 270' });
    return p.length > before ? undefined : { action, pages, degrees: s.degrees as 90 | 180 | 270 };
  }
  if (action === 'delete' || action === 'extract') { const pages = pageList(s.pages, at, p, true); return p.length > before ? undefined : { action, pages: pages as string[] } as PageStep; }
  if (action === 'reorder') {
    const o = s.order;
    if (!Array.isArray(o) || o.length < 1 || o.length > MAX_PAGES || !o.every((x) => isInt(x, 1, MAX_PAGES))) p.push({ field: `${at}.order`, problem: 'must be a list of page numbers' });
    return p.length > before ? undefined : { action, order: o as number[] };
  }
  if (action === 'crop') {
    const pages = pageList(s.pages, at, p, false);
    const box = {} as Box;
    for (const side of ['left', 'top', 'right', 'bottom'] as const) {
      const v = s[side];
      if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > MAX_POINTS) p.push({ field: `${at}.${side}`, problem: `must be a number of points from 0 to ${MAX_POINTS}` }); else box[side] = v;
    }
    if (p.length === before && Object.values(box).every((v) => v === 0)) p.push({ field: `${at}`, problem: 'must cut at least one side' });
    return p.length > before ? undefined : { action, pages, box };
  }
  const pages = pageList(s.pages, at, p, false);
  if (typeof s.document_id !== 'string' || !ID.test(s.document_id)) p.push({ field: `${at}.document_id`, problem: 'is not a document identifier' });
  if (!isInt(s.after_page, 0, MAX_PAGES)) p.push({ field: `${at}.after_page`, problem: 'must be a page number (0 puts the pages first)' });
  return p.length > before ? undefined : { action: 'insert', documentId: (s.document_id as string).toLowerCase(), pages, after: s.after_page as number };
}

/** Checks the body: a list of 1 to 20 steps, applied in the order given. */
export function checkPageSteps(input: unknown): PageStep[] {
  const body = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
  const p: FieldProblem[] = Object.keys(body).filter((k) => k !== 'steps').map((k) => ({ field: k, problem: 'is not a field of this operation' }));
  const raw = body.steps;
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > MAX_STEPS) return fail([...p, { field: 'steps', problem: `must be a list of 1 to ${MAX_STEPS} steps` }]);
  const steps = raw.map((r, i) => checkStep(r, i, p));
  if (p.length) fail(p);
  return steps as PageStep[];
}

/** The identifiers of the documents the steps insert pages from. */
export const insertSources = (steps: PageStep[]): string[] => [...new Set(steps.flatMap((s) => (s.action === 'insert' ? [s.documentId] : [])))];

const countOf = (pages: string[] | undefined, n: number, name: string): number => (pages ? new Set(resolveRanges(pages, n, name).flatMap((r) => Array.from({ length: r.to - r.from + 1 }, (_, k) => r.from + k))).size : n);

/**
 * Follows the page count through the steps in order. Every step is checked against the count it meets, so a step that does not fit is named
 * (steps[2].pages[0] ...). Returns the page count of the result. `insertCounts` holds the page count of each document pages are taken from.
 */
export function followSteps(steps: PageStep[], pageCount: number | undefined, insertCounts: ReadonlyMap<string, number | undefined>): number {
  if (pageCount === undefined) return fail([{ field: 'steps', problem: 'the page count of this document is not known, so page operations cannot be checked' }]);
  let n = pageCount;
  steps.forEach((s, i) => {
    const at = `steps[${i}]`;
    if (s.action === 'rotate' || s.action === 'crop') countOf(s.pages, n, `${at}.pages`);
    else if (s.action === 'delete') {
      const k = countOf(s.pages, n, `${at}.pages`);
      if (k >= n) fail([{ field: `${at}.pages`, problem: 'would leave the document with no pages' }]);
      n -= k;
    } else if (s.action === 'extract') n = countOf(s.pages, n, `${at}.pages`);
    else if (s.action === 'reorder') {
      if (s.order.length !== n || new Set(s.order).size !== n || s.order.some((x) => x > n)) fail([{ field: `${at}.order`, problem: `must list each of the ${n} pages once` }]);
    } else {
      const theirs = insertCounts.get(s.documentId);
      if (theirs === undefined) fail([{ field: `${at}.document_id`, problem: 'has no known page count, so its pages cannot be inserted' }]);
      if (s.after > n) fail([{ field: `${at}.after_page`, problem: `is past the last page (${n} pages at this step)` }]);
      n += countOf(s.pages, theirs as number, `${at}.pages`);
    }
    if (n > MAX_PAGES) fail([{ field: at, problem: `would make a document of more than ${MAX_PAGES} pages` }]);
  });
  return n;
}

/** The steps as they are kept with the request. */
export const stepsAsKept = (steps: PageStep[]): Record<string, unknown>[] => steps.map((s) => (s.action === 'insert' ? { action: s.action, document_id: s.documentId, ...(s.pages ? { pages: s.pages } : {}), after_page: s.after } : s.action === 'crop' ? { action: s.action, ...(s.pages ? { pages: s.pages } : {}), ...s.box } : { ...s }));
