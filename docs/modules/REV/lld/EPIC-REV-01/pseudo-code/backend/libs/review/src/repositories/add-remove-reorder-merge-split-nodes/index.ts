/**
 * @file    index.ts
 * @module  EPIC-REV-01 Human review and editing (APIs)
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/review/src/repositories/add-remove-reorder-merge-split-nodes/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-REV01-003
 * @subtask ST-REV01-003-BE-03
 */

export * from './contract';
export * from './database';
