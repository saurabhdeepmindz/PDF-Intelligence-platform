/**
 * @file    index.ts
 * @module  Publishing
 *
 * @description
 * Public exports of the publishing library. In plain words: the only file other code imports from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @status  skeleton
 */
export { PublishUnpublishService, PUBLISH_ROLES } from './services/publish-unpublish.service';
export type { PublishableDocument, PublishableSource, PublicationAnswer } from './services/publish-unpublish.service';
export { PrismaPublicationsRepository } from './repositories/publish-unpublish';
export type { PublicationRow, PublicationStatus, PublicationsRepository } from './repositories/publish-unpublish';
export { InMemoryPublications } from './testing/in-memory-publications';
