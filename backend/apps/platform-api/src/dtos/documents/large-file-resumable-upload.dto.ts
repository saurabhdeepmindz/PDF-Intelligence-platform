/**
 * @file    large-file-resumable-upload.dto.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The request and answer shapes of the resumable upload. In plain words: what the sender is told about an upload and its parts, and the 202 answer after the parts are joined.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/large-file-resumable-upload.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-003
 * @ac       AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-02, API-DOC-03, API-DOC-04
 * @subtask  ST-ING01-003-BE-04
 */


import type { AcceptedView, PartView, UploadView } from '@pdf/documents';
import { SingleFileUploadDto } from './single-file-upload.dto';

export class LargeFileResumableUploadDto {
  static toUpload(u: UploadView): Record<string, unknown> {
    return { upload_id: u.uploadId, file_name: u.fileName, size_bytes: u.sizeBytes, part_size_bytes: u.partSizeBytes, total_parts: u.totalParts, expires_at: u.expiresAt.toISOString(), parts_received: u.partsReceived, next_part: u.nextPart };
  }

  static toPart(p: PartView): Record<string, unknown> {
    return { ...LargeFileResumableUploadDto.toUpload(p), part_number: p.partNumber, part_sha256: p.partSha256 };
  }

  static toAccepted(a: AcceptedView): Record<string, unknown> {
    return SingleFileUploadDto.toAccepted({ document: a.document, jobId: a.jobId, duplicateOf: a.duplicateOf, linked: a.linked });
  }
}
