/**
 * @file    index.ts
 * @module  Feedback
 *
 * @description
 * Public exports of the feedback library. In plain words: the only file other code imports from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @status  skeleton
 */
export { FeedbackTypesService } from './services/feedback-types.service';
export type { TypeView } from './services/feedback-types.service';
export { PrismaFeedbackTypesRepository } from './repositories/feedback-types';
export type { FeedbackTypeRow, FeedbackTypesRepository } from './repositories/feedback-types';
export { InMemoryFeedbackTypes } from './testing/in-memory-feedback-types';
export { DEFAULT_TYPES, DEFAULT_TYPE_KEY, MAX_TYPES } from './types-model';
export { AnchoredFeedbackService } from './services/anchored-feedback.service';
export type { FeedbackDocument, FeedbackDocuments } from './services/anchored-feedback.service';
export { PrismaFeedbackItemsRepository } from './repositories/feedback-items';
export type { FeedbackItemRow, FeedbackItemsRepository } from './repositories/feedback-items';
export { InMemoryFeedbackItems } from './testing/in-memory-feedback-items';
export { MAX_BODY, MAX_QUOTE } from './feedback-model';
export { AdminFeedbackConsoleService } from './services/admin-feedback-console.service';
export type { FeedbackPage, FeedbackThread } from './services/admin-feedback-console.service';
export type { ItemFilter, SectionCount } from './repositories/feedback-items';
export { DEFAULT_LIMIT, MAX_LIMIT } from './list-model';
export { ThreadedRepliesService } from './services/threaded-replies.service';
export type { ReplyResult } from './services/threaded-replies.service';
export { PrismaFeedbackRepliesRepository } from './repositories/feedback-replies';
export type { FeedbackReplyRow, FeedbackRepliesRepository } from './repositories/feedback-replies';
export { InMemoryFeedbackReplies } from './testing/in-memory-feedback-replies';
export { EDIT_WINDOW_MS, MAX_REPLY } from './reply-model';
export { StatusWorkflowService } from './services/status-workflow.service';
export type { StatusResult } from './services/status-workflow.service';
export { PrismaFeedbackStatusesRepository } from './repositories/feedback-statuses';
export type { FeedbackStatusRow, FeedbackStatusesRepository, StatusHistoryRow } from './repositories/feedback-statuses';
export { InMemoryFeedbackStatuses } from './testing/in-memory-feedback-statuses';
export { DEFAULT_STATUSES, MAX_STATUSES, MAX_NOTE } from './status-model';
export { ADMIN_ROLES, MANAGER_ROLES, WRITER_ROLES } from './problem';
