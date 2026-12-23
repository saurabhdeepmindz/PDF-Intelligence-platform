/**
 * @file    index.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * The public face of the reviews store.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/repositories/document-reviews/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-001
 * @ac       AC-REV-01
 * @contract API-REV-02
 * @subtask  ST-REV01-001-BE-03
 */


export * from './contract';
export { PrismaReviewsRepository } from './database';
