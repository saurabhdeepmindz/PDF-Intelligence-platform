/**
 * @file    contract.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * What the metadata store offers. In plain words: read a document and write a change to its description, tags and metadata.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/client-supplied-metadata-tags/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-006
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-006-BE-03
 */


import type { DocumentPatch } from '../../metadata-rules';
import type { DocumentRow } from '../single-file-upload';

export interface ClientSuppliedMetadataTagsRepository {
  /** One document of this tenant that is not removed; another tenant's identifier answers nothing. */
  find(tenantId: string, id: string): Promise<DocumentRow | undefined>;
  /** Writes the change in one statement and returns the document; nothing when the document is not this tenant's. */
  update(tenantId: string, id: string, patch: DocumentPatch): Promise<DocumentRow | undefined>;
}
