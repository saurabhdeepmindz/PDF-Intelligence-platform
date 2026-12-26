/**
 * @file    feedback-routes.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The routes of feedback. In plain words: which address and method reach which call.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/http/feedback-routes.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-01
 */


import type { FeedbackTypesController } from '../controllers/feedback/feedback-types.controller';
import type { AnchoredFeedbackController } from '../controllers/feedback/anchored-feedback.controller';
import type { ThreadedRepliesController } from '../controllers/feedback/threaded-replies.controller';
import type { StatusWorkflowController } from '../controllers/feedback/status-workflow.controller';
import type { AdminFeedbackConsoleController } from '../controllers/feedback/admin-feedback-console.controller';

export type FeedbackTarget = 'createFeedbackType' | 'listFeedbackTypes' | 'updateFeedbackType' | 'createFeedback' | 'listFeedback' | 'getFeedback' | 'createFeedbackReply' | 'editFeedbackReply' | 'listFeedbackStatuses' | 'replaceFeedbackStatuses' | 'setFeedbackStatus';
export type FeedbackCalls = Pick<FeedbackTypesController, 'createFeedbackType' | 'listFeedbackTypes' | 'updateFeedbackType'> & Pick<AnchoredFeedbackController, 'createFeedback'> & Pick<AdminFeedbackConsoleController, 'listFeedback' | 'getFeedback'> & Pick<ThreadedRepliesController, 'createFeedbackReply' | 'editFeedbackReply'> & Pick<StatusWorkflowController, 'listFeedbackStatuses' | 'replaceFeedbackStatuses' | 'setFeedbackStatus'>;
const ID = '([^/]+)';

export const FEEDBACK_ROUTES: ReadonlyArray<{ method: string; pattern: RegExp; target: FeedbackTarget; param?: string; param2?: string }> = [
  { method: 'POST', pattern: /^\/api\/v1\/feedback-types$/, target: 'createFeedbackType' },
  { method: 'GET', pattern: /^\/api\/v1\/feedback-types$/, target: 'listFeedbackTypes' },
  { method: 'POST', pattern: /^\/api\/v1\/feedback$/, target: 'createFeedback' },
  { method: 'GET', pattern: /^\/api\/v1\/feedback$/, target: 'listFeedback' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/feedback/${ID}$`), target: 'getFeedback', param: 'feedback_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/feedback/${ID}/replies$`), target: 'createFeedbackReply', param: 'feedback_id' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/feedback/${ID}/replies/${ID}$`), target: 'editFeedbackReply', param: 'feedback_id', param2: 'reply_id' },
  { method: 'GET', pattern: /^\/api\/v1\/feedback-statuses$/, target: 'listFeedbackStatuses' },
  { method: 'PUT', pattern: /^\/api\/v1\/feedback-statuses$/, target: 'replaceFeedbackStatuses' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/feedback/${ID}/status$`), target: 'setFeedbackStatus', param: 'feedback_id' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/feedback-types/${ID}$`), target: 'updateFeedbackType', param: 'type_id' },
];
