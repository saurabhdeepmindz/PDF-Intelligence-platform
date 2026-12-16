/**
 * @file    index.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Public exports of the metadata store.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/client-supplied-metadata-tags/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-006
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-006-BE-03
 */


export * from './contract';
export { PrismaClientSuppliedMetadataTagsRepository } from './database';
