/**
 * @file    index.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/client-supplied-metadata-tags/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-ING01-006
 * @subtask ST-ING01-006-BE-03
 */

export * from './contract';
export * from './database';
