/**
 * @file    index.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/tenancy/src/repositories/canonical-structured-output/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-STR01-006
 * @subtask ST-STR01-006-BE-03
 */

export * from './contract';
export * from './database';
