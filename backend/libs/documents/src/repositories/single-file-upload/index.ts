/**
 * @file    index.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Public exports of the single file upload store.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/single-file-upload/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-001-BE-03
 */


export * from './contract';
export { PrismaSingleFileUploadRepository, documentRow } from './database';
