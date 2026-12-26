/**
 * @file    reply-model.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The rules of replies. In plain words: what a reply may hold, how long a reply can still be edited, and who may reply. No I/O.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/reply-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-005
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-04, API-FBK-11
 * @subtask  ST-FBK01-005-BE-05
 */


import { isObject, plain, unknownKeys, MANAGER_ROLES } from './problem';
import type { Problem } from './problem';
import type { FeedbackItemRow } from './repositories/feedback-items';

export const MAX_REPLY = 4000;
/** How long the author of a reply may still change it. Suggested: 15 minutes; KCHSL to confirm. */
export const EDIT_WINDOW_MS = 15 * 60 * 1000;

/** The text of a reply, or the problems found. */
export function replyRequest(input: unknown): { body: string } | Problem[] {
  if (!isObject(input)) return [{ field: '(body)', problem: 'must be an object with body' }];
  const problems = unknownKeys(input, ['body']);
  if (typeof input.body !== 'string' || input.body.trim().length < 1) problems.push({ field: 'body', problem: 'must not be empty' });
  else if (input.body.length > MAX_REPLY) problems.push({ field: 'body', problem: `must be at most ${MAX_REPLY} characters` });
  else if (!plain(input.body)) problems.push({ field: 'body', problem: 'must not hold control characters' });
  return problems.length ? problems : { body: (input.body as string).trim() };
}

/** Who may reply in the thread of a piece of feedback: the roles that manage feedback, and the person who wrote it. */
export const mayReply = (role: string, userId: string, item: Pick<FeedbackItemRow, 'authorId'>): boolean => MANAGER_ROLES.has(role) || item.authorId === userId;

/** A reply can be changed by its author only, and only inside the window after it was written. */
export const mayEdit = (reply: { authorId: string; createdAt: Date }, userId: string, now: Date): boolean => reply.authorId === userId && now.getTime() - reply.createdAt.getTime() <= EDIT_WINDOW_MS;
