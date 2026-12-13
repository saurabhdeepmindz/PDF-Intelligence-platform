/**
 * @file    index.ts
 * @module  EPIC-DOC-01 Document repository, versions, retention and recycle bin
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/document-metadata-catalogue/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-DOC01-004
 * @subtask ST-DOC01-004-BE-03
 */

export * from './contract';
export * from './database';
