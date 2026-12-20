/**
 * @file    index.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The way into the recycle-bin store.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/repositories/soft-delete-restore/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-009
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract none
 * @subtask  ST-DOC01-009-BE-03
 */


export * from './contract';
export { PrismaSoftDeleteRestoreRepository } from './database';
