/**
 * @file    index.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The way into the storage-backend store.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/pluggable-storage-backends/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-010
 * @ac       AC-DOC-28, AC-DOC-29, AC-DOC-30, AC-DOC-31, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-ENG-04, API-ENG-05, API-ENG-06
 * @subtask  ST-DOC01-010-BE-03
 */


export * from './contract';
export { PrismaPluggableStorageBackendsRepository } from './database';
