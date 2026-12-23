/**
 * @file    comparison-request.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The body of a comparison. In plain words: which two versions to compare and whether to ignore spaces and letter case; anything else is refused with the field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/comparison-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-SEC-CMP-02
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-02
 */


import type { Problem } from '../insights/type-definitions';
import { MAX_FEEDBACK } from './carry-forward';
import type { FeedbackItem } from './carry-forward';
import type { CompareOptions } from './text-units';

export interface ComparisonRequest { fromVersion: number; toVersion: number; options: CompareOptions; summary: boolean; visual: boolean; language: string | null; feedback: FeedbackItem[] }
const LANGUAGE = /^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/;
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];
const whole = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 100000;

/** The feedback of the earlier version: up to 200 items of {id, section_id (null when it is not tied to a section), text}. */
function feedbackOf(v: unknown): { items: FeedbackItem[] } | Problem[] {
  if (v === undefined) return { items: [] };
  if (!Array.isArray(v) || v.length > MAX_FEEDBACK) return bad('feedback', `send a list of at most ${MAX_FEEDBACK} items`);
  const ids = new Set<string>();
  const out: FeedbackItem[] = [];
  for (const [i, x] of v.entries()) {
    const f = x as Record<string, unknown> | null;
    const at = `feedback[${i}]`;
    if (typeof f !== 'object' || f === null || Array.isArray(f) || Object.keys(f).some((k) => !['id', 'section_id', 'text'].includes(k))) return bad(at, 'send an object with id, section_id and text');
    if (typeof f.id !== 'string' || !/^[\w.:-]{1,64}$/.test(f.id)) return bad(`${at}.id`, 'give an identifier of 1 to 64 letters, digits or . : - _');
    if (ids.has(f.id)) return bad(`${at}.id`, 'this identifier is used twice');
    ids.add(f.id);
    if (f.section_id !== null && (typeof f.section_id !== 'string' || !/^[\w.:-]{1,64}$/.test(f.section_id))) return bad(`${at}.section_id`, 'give the section_id of a section of the earlier version, or null');
    if (typeof f.text !== 'string' || f.text.trim().length === 0 || f.text.length > 2000) return bad(`${at}.text`, 'give the text of the feedback (1 to 2000 characters)');
    out.push({ id: f.id, sectionId: f.section_id as string | null, text: f.text });
  }
  return { items: out };
}

/** The body of a comparison: from_version and to_version (whole numbers of versions of the document), ignore_whitespace (default true) and ignore_case (default false). */
export function comparisonRequest(input: unknown): ComparisonRequest | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return bad('body', 'send an object with from_version and to_version');
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).find((k) => !['from_version', 'to_version', 'ignore_whitespace', 'ignore_case', 'summary', 'visual', 'language', 'feedback'].includes(k));
  if (extra) return bad(extra, 'this field is not part of the contract');
  if (!whole(o.from_version)) return bad('from_version', 'give the number of a version of the document (a whole number from 1)');
  if (!whole(o.to_version)) return bad('to_version', 'give the number of a version of the document (a whole number from 1)');
  if (o.language !== undefined && (typeof o.language !== 'string' || !LANGUAGE.test(o.language))) return bad('language', 'give a language code such as en or hi');
  for (const k of ['ignore_whitespace', 'ignore_case', 'summary', 'visual'] as const) if (o[k] !== undefined && typeof o[k] !== 'boolean') return bad(k, 'give true or false');
  const feedback = feedbackOf(o.feedback);
  if (Array.isArray(feedback)) return feedback;
  return { fromVersion: o.from_version, toVersion: o.to_version, options: { ignoreWhitespace: o.ignore_whitespace !== false, ignoreCase: o.ignore_case === true }, summary: o.summary !== false, visual: o.visual !== false, language: (o.language as string | undefined) ?? null, feedback: feedback.items };
}
