/**
 * @file    node-edit-request.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Reads the body of an edit of a node. In plain words: the revision the reviewer worked from, and any of the new number, title and text; anything else is refused with the field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/review/node-edit-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-002
 * @ac       AC-REV-05, AC-REV-06, AC-SEC-REV-02
 * @contract API-REV-03
 * @subtask  ST-REV01-002-BE-02
 */


import type { Problem } from '../insights/type-definitions';

export interface NodeEdit { baseRevision: number; number?: string | null; title?: string | null; text?: string }
export const NODE_ID = /^[A-Za-z0-9._:-]{1,64}$/;
const FIELDS = ['base_revision', 'number', 'title', 'text'];
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];

/** The body of an edit: base_revision (the revision of the review the reviewer read, whole number from 1) and at least one of number (up to 40 characters or null), title (up to 500 or null) and text (up to 200000). */
export function nodeEditRequest(input: unknown): NodeEdit | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return bad('body', 'send an object with base_revision and the value to change');
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).find((k) => !FIELDS.includes(k));
  if (extra) return bad(extra, 'this field is not part of the contract');
  const rev = o.base_revision;
  if (typeof rev !== 'number' || !Number.isInteger(rev) || rev < 1 || rev > 1000000) return bad('base_revision', 'give the revision of the review you read (a whole number from 1)');
  const out: NodeEdit = { baseRevision: rev };
  for (const [key, max] of [['number', 40], ['title', 500]] as const) {
    const v = o[key];
    if (v === undefined) continue;
    if (v !== null && (typeof v !== 'string' || v.trim().length === 0 || v.length > max || CONTROL.test(v))) return bad(key, `give a text of 1 to ${max} characters, or null for none`);
    out[key] = v === null ? null : v.trim();
  }
  if (o.text !== undefined) {
    if (typeof o.text !== 'string' || o.text.length > 200000 || CONTROL.test(o.text)) return bad('text', 'give the text (up to 200000 characters, no control characters)');
    out.text = o.text;
  }
  if (out.number === undefined && out.title === undefined && out.text === undefined) return bad('body', 'send at least one of number, title and text');
  return out;
}
