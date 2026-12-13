/**
 * @file    index.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/repositories/api-versioning-backward-compatibility/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-DEV01-009
 * @subtask ST-DEV01-009-BE-03
 */

export * from './contract';
export * from './database';
