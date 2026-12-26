/**
 * @file    status-model.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The rules of statuses. In plain words: the three statuses every tenant starts with, what a tenant may set instead, and what a change of status must hold. No I/O.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/status-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-006
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-05, API-FBK-12, API-FBK-13
 * @subtask  ST-FBK01-006-BE-05
 */


import { isObject, plain, unknownKeys } from './problem';
import type { Problem } from './problem';

export const MAX_STATUSES = 20;
export const MAX_NOTE = 1000;
const KEY = /^[a-z][a-z0-9_]{1,39}$/;

export interface StatusDef { key: string; label: string; closed: boolean }

/** The statuses a tenant starts with, in order; the first is the status of new feedback. A closed status ends the work on a piece of feedback. */
export const DEFAULT_STATUSES: ReadonlyArray<StatusDef> = [
  { key: 'pending', label: 'Pending', closed: false },
  { key: 'reviewed', label: 'Reviewed', closed: false },
  { key: 'resolved', label: 'Resolved', closed: true },
];

/** The ordered statuses a tenant sets, or the problems found. */
export function statusSetRequest(input: unknown): { statuses: StatusDef[] } | Problem[] {
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object with statuses' }];
  const problems = unknownKeys(input, ['statuses']);
  const list = input.statuses;
  if (!Array.isArray(list) || list.length < 1 || list.length > MAX_STATUSES) return [...problems, { field: 'statuses', problem: `must be a list of 1 to ${MAX_STATUSES} statuses` }];
  const seen = new Set<string>();
  const out: StatusDef[] = [];
  list.forEach((s, i) => {
    const at = `statuses[${i}]`;
    if (!isObject(s)) { problems.push({ field: at, problem: 'must be an object with key and label' }); return; }
    problems.push(...unknownKeys(s, ['key', 'label', 'closed'], `${at}.`));
    if (typeof s.key !== 'string' || !KEY.test(s.key)) problems.push({ field: `${at}.key`, problem: 'must be 2 to 40 characters: lower-case letters, digits and _, starting with a letter' });
    else if (seen.has(s.key)) problems.push({ field: `${at}.key`, problem: 'is used twice' });
    else seen.add(s.key);
    if (typeof s.label !== 'string' || s.label.trim().length < 1 || s.label.length > 80 || !plain(s.label)) problems.push({ field: `${at}.label`, problem: 'must be 1 to 80 characters without control characters' });
    if (s.closed !== undefined && typeof s.closed !== 'boolean') problems.push({ field: `${at}.closed`, problem: 'must be true or false' });
    if (typeof s.key === 'string' && typeof s.label === 'string') out.push({ key: s.key, label: s.label.trim(), closed: s.closed === true });
  });
  return problems.length ? problems : { statuses: out };
}

/** The new status and the note of a change, or the problems found. */
export function statusChange(input: unknown): { status: string; note: string | null } | Problem[] {
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object with status' }];
  const problems = unknownKeys(input, ['status', 'note']);
  if (typeof input.status !== 'string' || !KEY.test(input.status)) problems.push({ field: 'status', problem: 'must be the key of a status' });
  if (input.note !== undefined && (typeof input.note !== 'string' || input.note.length > MAX_NOTE || !plain(input.note))) problems.push({ field: 'note', problem: `must be text of at most ${MAX_NOTE} characters without control characters` });
  const note = typeof input.note === 'string' && input.note.trim() ? input.note.trim() : null;
  return problems.length ? problems : { status: input.status as string, note };
}
