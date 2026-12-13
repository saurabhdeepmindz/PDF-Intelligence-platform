/**
 * @file    index.ts
 * @module  EPIC-RCH-01 Tables, images, forms and rich element extraction
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/tenancy/src/repositories/table-detection-extraction/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-RCH01-001
 * @subtask ST-RCH01-001-BE-03
 */

export * from './contract';
export * from './database';
