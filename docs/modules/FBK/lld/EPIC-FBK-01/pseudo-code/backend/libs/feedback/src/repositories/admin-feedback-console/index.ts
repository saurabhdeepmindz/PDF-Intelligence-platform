/**
 * @file    index.ts
 * @module  EPIC-FBK-01 Feedback, annotations and collaboration
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/admin-feedback-console/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-FBK01-008
 * @subtask ST-FBK01-008-BE-03
 */

export * from './contract';
export * from './database';
