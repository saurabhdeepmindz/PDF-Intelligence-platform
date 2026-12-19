/**
 * @file    version-management.dto.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The shapes of document versions. In plain words: a version shows its number, whether it is current, the file name, size, page count, uploader and date; the place where the file is kept is never shown.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/version-management.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-005
 * @ac       AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 * @contract API-DOC-12, API-DOC-13, API-DOC-14
 * @subtask  ST-DOC01-005-BE-04
 */


import type { VersionAdded, VersionRow } from '@pdf/documents';

export class VersionManagementDto {
  static toVersion(v: VersionRow): Record<string, unknown> {
    return { document_id: v.documentId, version: v.version, current: v.current, original_name: v.originalName, size_bytes: v.sizeBytes, content_hash: v.contentHash, page_count: v.pageCount ?? null, source: v.source, uploaded_by: v.createdBy, created_at: v.createdAt.toISOString() };
  }

  static toAccepted(r: VersionAdded): Record<string, unknown> {
    return { document_id: r.document.id, version: r.version.version, job_id: r.jobId || null, status_path: `/api/v1/documents/${r.document.id}/status` };
  }
}
