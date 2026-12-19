/**
 * @file    merge-split-rules.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The rules of merge and split. In plain words: which sources a merge may take (2 to 50 documents of the caller, none quarantined or failed), the three ways to split (page ranges, every N pages, a size limit), and how a page range such as "3-5" or "7-" is read and checked against the page count of the document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/operations/merge-split-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-001
 * @ac       AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-18, API-DOC-19
 * @subtask  ST-OPS01-001-BE-01
 */


import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';
import type { DocumentStatus } from '../document-rules';

export const MERGE_MIN = 2;
export const MERGE_MAX = 50;
export const MAX_PARTS = 100;
export const SPLIT_MODES = ['ranges', 'every_pages', 'max_mb'] as const;
export type SplitMode = (typeof SPLIT_MODES)[number];
export interface PageRange { from: number; to: number }
export interface MergeRequest { documentIds: string[]; title?: string }
export type SplitRequest = { mode: 'ranges'; ranges: string[] } | { mode: 'every_pages'; pages: number } | { mode: 'max_mb'; megabytes: number };

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const RANGE = /^(\d{1,6})(?:-(\d{0,6}))?$/;
const HIDDEN_CONTROL = /[\u0000-\u001f\u007f]/;
/** Documents in these states hold a file that can be read; the others are not yet checked, damaged or in quarantine. */
const USABLE: ReadonlySet<DocumentStatus> = new Set<DocumentStatus>(['Queued', 'Processing', 'Needs Review', 'Completed']);

const MERGE_RULES: Readonly<Record<string, FieldRule>> = { title: { type: 'string', min: 1, max: 200, optional: true } };
const SPLIT_RULES: Readonly<Record<string, FieldRule>> = {
  mode: { type: 'enum', values: SPLIT_MODES },
  every_pages: { type: 'int', min: 1, max: 10000, optional: true },
  max_mb: { type: 'int', min: 1, max: 500, optional: true },
};

export const fail = (fields: FieldProblem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields }); };
const record = (input: unknown): Record<string, unknown> => (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;

/** A list of texts: the list and each entry are checked, and every problem is named with its place. */
function texts(value: unknown, field: string, min: number, max: number, each: (x: string) => string | undefined): { list: string[]; problems: FieldProblem[] } {
  if (!Array.isArray(value)) return { list: [], problems: [{ field, problem: 'must be a list' }] };
  if (value.length < min || value.length > max) return { list: [], problems: [{ field, problem: `must hold from ${min} to ${max} entries` }] };
  const problems: FieldProblem[] = [];
  value.forEach((x, i) => {
    const bad = typeof x !== 'string' ? 'must be text' : each(x);
    if (bad) problems.push({ field: `${field}[${i}]`, problem: bad });
  });
  return { list: value as string[], problems };
}

/** Checks the body of a merge: the documents (2 to 50, each once) and an optional title. */
export function checkMerge(validator: RequestValidator, input: unknown): MergeRequest {
  const { document_ids: ids, ...rest } = record(input);
  const problems: FieldProblem[] = [];
  const seen = new Set<string>();
  const found = texts(ids, 'document_ids', MERGE_MIN, MERGE_MAX, (x) => !ID.test(x) ? 'is not a document identifier' : seen.has(x.toLowerCase()) ? 'is listed twice' : void seen.add(x.toLowerCase()));
  problems.push(...found.problems);
  let title: string | undefined;
  try { title = (validator.validate(MERGE_RULES, rest) as { title?: string }).title; } catch (e) { problems.push(...((e as { fields?: FieldProblem[] }).fields ?? fail([]))); }
  if (title !== undefined && HIDDEN_CONTROL.test(title)) problems.push({ field: 'title', problem: 'must not contain control characters' });
  if (problems.length) fail(problems);
  return { documentIds: found.list.map((x) => x.toLowerCase()), title };
}

/** Checks the body of a split: the way to split and the one field that way needs. */
export function checkSplit(validator: RequestValidator, input: unknown): SplitRequest {
  const { ranges, ...rest } = record(input);
  const problems: FieldProblem[] = [];
  let v: { mode?: SplitMode; every_pages?: number; max_mb?: number } = {};
  try { v = validator.validate(SPLIT_RULES, rest) as typeof v; } catch (e) { problems.push(...((e as { fields?: FieldProblem[] }).fields ?? fail([]))); }
  const need = (name: string, given: boolean, wanted: boolean): void => {
    if (wanted && !given) problems.push({ field: name, problem: `is needed when mode is ${v.mode}` });
    if (!wanted && given) problems.push({ field: name, problem: `is not used when mode is ${v.mode}` });
  };
  if (v.mode) {
    need('ranges', ranges !== undefined, v.mode === 'ranges');
    need('every_pages', v.every_pages !== undefined, v.mode === 'every_pages');
    need('max_mb', v.max_mb !== undefined, v.mode === 'max_mb');
  }
  let list: string[] = [];
  if (v.mode === 'ranges' && ranges !== undefined) {
    const t = texts(ranges, 'ranges', 1, MAX_PARTS, (x) => (RANGE.test(x) ? undefined : 'is not a page range (for example 3, 2-5 or 7-)'));
    list = t.list; problems.push(...t.problems);
  }
  if (problems.length) fail(problems);
  if (v.mode === 'ranges') return { mode: 'ranges', ranges: list };
  return v.mode === 'every_pages' ? { mode: 'every_pages', pages: v.every_pages as number } : { mode: 'max_mb', megabytes: v.max_mb as number };
}

/** Reads the page ranges against the page count; "7-" runs to the last page. Every range outside the document is named. */
export function resolveRanges(ranges: string[], pageCount: number | undefined, name = 'ranges'): PageRange[] {
  if (pageCount === undefined) return fail([{ field: name, problem: 'the page count of this document is not known, so page ranges cannot be checked' }]);
  const problems: FieldProblem[] = [];
  const out = ranges.map((text, i) => {
    const m = RANGE.exec(text) as RegExpExecArray;
    const from = Number(m[1]);
    const to = m[2] === undefined ? from : m[2] === '' ? pageCount : Number(m[2]);
    if (from < 1 || to < from) problems.push({ field: `${name}[${i}]`, problem: `${text} is not a valid range` });
    else if (to > pageCount) problems.push({ field: `${name}[${i}]`, problem: `${text} is outside the document (it has ${pageCount} pages)` });
    return { from, to };
  });
  if (problems.length) fail(problems);
  return out;
}

/** How many parts an every-N-pages split makes. */
export const partsOf = (pageCount: number, every: number): number => Math.ceil(pageCount / every);

/** Why a document cannot be a source, in plain words, or undefined when it can. */
export function unusable(status: DocumentStatus): string | undefined {
  if (USABLE.has(status)) return undefined;
  return status === 'Quarantined' ? 'is in quarantine and cannot be used' : status === 'Failed' ? 'failed its checks and cannot be used' : 'has not been checked yet and cannot be used';
}
