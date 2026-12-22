/**
 * @file    feedback-request.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The request of a feedback analysis. In plain words: reads the comments and the limits asked for, and refuses what is outside the contract before any model is called.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/feedback-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-009
 * @ac       AC-INS-36, AC-INS-40, AC-SEC-INS-02
 * @contract API-CNT-13
 * @subtask  ST-INS01-009-BE-01
 */


import type { Problem } from './type-definitions';

export const MAX_COMMENTS = 500;
export const MAX_COMMENT = 2000;
export interface FeedbackComment { id: string; text: string; blockId: string | null; page: number | null }
export interface FeedbackRequest { comments: FeedbackComment[]; themes: number; examples: number }
const ID = /^[A-Za-z0-9._:-]{1,64}$/;
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];
const count = (v: unknown, name: string, dflt: number, max: number): number | Problem[] => v === undefined ? dflt : Number.isInteger(v) && (v as number) >= 1 && (v as number) <= max ? (v as number) : bad(name, `give a whole number from 1 to ${max}`);

/** The body of a feedback analysis: the comments (id, text, and where in the document they refer to), the most themes wanted (default 10, up to 20) and the examples shown for each (default 3, up to 5). */
export function feedbackRequest(input: unknown): FeedbackRequest | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return bad('body', 'send an object with comments');
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).find((k) => k !== 'comments' && k !== 'max_themes' && k !== 'examples');
  if (extra) return bad(extra, 'this field is not part of the contract');
  if (!Array.isArray(o.comments) || o.comments.length === 0 || o.comments.length > MAX_COMMENTS) return bad('comments', `give 1 to ${MAX_COMMENTS} comments`);
  const seen = new Set<string>();
  const comments: FeedbackComment[] = [];
  for (const [i, c] of o.comments.entries()) {
    const at = `comments[${i}]`;
    if (typeof c !== 'object' || c === null || Array.isArray(c)) return bad(at, 'send an object with id and text');
    const r = c as Record<string, unknown>;
    const extraField = Object.keys(r).find((k) => k !== 'id' && k !== 'text' && k !== 'block_id' && k !== 'page');
    if (extraField) return bad(`${at}.${extraField}`, 'this field is not part of the contract');
    if (typeof r.id !== 'string' || !ID.test(r.id)) return bad(`${at}.id`, 'give an identifier of 1 to 64 letters, digits or . _ : -');
    if (seen.has(r.id)) return bad(`${at}.id`, 'this identifier is used twice');
    seen.add(r.id);
    if (typeof r.text !== 'string' || r.text.trim().length === 0 || r.text.length > MAX_COMMENT) return bad(`${at}.text`, `give a comment of 1 to ${MAX_COMMENT} characters`);
    if (r.block_id !== undefined && (typeof r.block_id !== 'string' || !ID.test(r.block_id))) return bad(`${at}.block_id`, 'give the identifier of a block of the document');
    if (r.page !== undefined && !(Number.isInteger(r.page) && (r.page as number) >= 1)) return bad(`${at}.page`, 'give a page number from 1');
    comments.push({ id: r.id, text: r.text.trim(), blockId: (r.block_id as string | undefined) ?? null, page: (r.page as number | undefined) ?? null });
  }
  const themes = count(o.max_themes, 'max_themes', 10, 20);
  if (Array.isArray(themes)) return themes;
  const examples = count(o.examples, 'examples', 3, 5);
  if (Array.isArray(examples)) return examples;
  return { comments, themes, examples };
}
