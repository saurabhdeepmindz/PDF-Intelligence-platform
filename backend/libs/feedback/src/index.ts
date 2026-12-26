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
export { ADMIN_ROLES, MANAGER_ROLES, WRITER_ROLES } from './problem';
