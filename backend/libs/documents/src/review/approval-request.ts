/**
 * @file    approval-request.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Reads the body of an approval or of a return. In plain words: the revision the approver read, and an optional note for an approval or the reason for a return; anything else is refused with the field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/review/approval-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-005
 * @ac       AC-REV-21, AC-REV-23, AC-SEC-REV-02
 * @contract API-REV-07, API-REV-08
 * @subtask  ST-REV01-005-BE-02
 */



import type { Problem } from '../insights/type-definitions';

export interface ApprovalDecision { baseRevision: number; note: string | null }
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
export const MAX_NOTE = 2000;
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];

/** The body of an approval (base_revision and an optional comment of up to 2000 characters) or of a return (base_revision and a reason of 1 to 2000 characters, required). */
export function approvalRequest(input: unknown, kind: 'approve' | 'return'): ApprovalDecision | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return bad('body', 'send an object with base_revision');
  const o = input as Record<string, unknown>;
  const field = kind === 'approve' ? 'comment' : 'reason';
  const extra = Object.keys(o).find((k) => k !== 'base_revision' && k !== field);
  if (extra) return bad(extra, 'this field is not part of the contract');
  const rev = o.base_revision;
  if (typeof rev !== 'number' || !Number.isInteger(rev) || rev < 1 || rev > 1000000) return bad('base_revision', 'give the revision of the review you read (a whole number from 1)');
  const v = o[field];
  if (v === undefined || v === null) return kind === 'return' ? bad(field, 'give the reason for sending the review back') : { baseRevision: rev, note: null };
  if (typeof v !== 'string' || v.length > MAX_NOTE || CONTROL.test(v)) return bad(field, `give a text of up to ${MAX_NOTE} characters, without control characters`);
  const text = v.trim();
  if (text.length === 0) return kind === 'return' ? bad(field, 'give the reason for sending the review back') : { baseRevision: rev, note: null };
  return { baseRevision: rev, note: text };
}
