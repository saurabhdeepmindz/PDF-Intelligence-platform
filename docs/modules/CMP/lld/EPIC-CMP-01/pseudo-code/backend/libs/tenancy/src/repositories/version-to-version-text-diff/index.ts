/**
 * @file    index.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/tenancy/src/repositories/version-to-version-text-diff/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-CMP01-001
 * @subtask ST-CMP01-001-BE-03
 */

export * from './contract';
export * from './database';
