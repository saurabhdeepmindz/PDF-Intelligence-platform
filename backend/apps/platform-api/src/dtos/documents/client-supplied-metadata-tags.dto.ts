/**
 * @file    client-supplied-metadata-tags.dto.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The answer shape of the metadata change. In plain words: the document as the contract shows it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/client-supplied-metadata-tags.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-006
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-08
 * @subtask  ST-ING01-006-BE-04
 */


import type { DocumentRow } from '@pdf/documents';
import { SingleFileUploadDto } from './single-file-upload.dto';

export class ClientSuppliedMetadataTagsDto {
  static toView(d: DocumentRow): Record<string, unknown> { return SingleFileUploadDto.toView(d); }
}
