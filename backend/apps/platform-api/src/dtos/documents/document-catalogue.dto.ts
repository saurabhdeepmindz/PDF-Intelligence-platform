/**
 * @file    document-catalogue.dto.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The shapes of the document catalogue. In plain words: one entry per document with its metadata, uploader, dates, size and page count, and the processing history on the entry that is read on its own.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/document-catalogue.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-004
 * @ac       AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-06, API-DOC-07
 * @subtask  ST-DOC01-004-BE-01
 */


import type { CatalogueEntry } from '@pdf/documents';

export class DocumentCatalogueDto {
  static toEntry(e: CatalogueEntry): Record<string, unknown> {
    const d = e.document;
    return {
      document_id: d.id, title: d.title, description: d.description ?? null, tags: d.tags, metadata: d.metadata, status: d.status, status_reason: d.statusReason ?? null, lifecycle_state: d.lifecycleState ?? 'Draft', legal_hold: d.legalHoldAt !== undefined, version: d.version,
      original_name: d.originalName, content_type: d.contentType, size_bytes: d.sizeBytes, page_count: d.pageCount ?? null, profile: d.profile, classification: d.classification ?? null,
      external_ref: d.externalRef ?? null, owner: d.owner ?? null, uploaded_by: d.createdBy, created_at: d.createdAt.toISOString(), updated_at: d.updatedAt.toISOString(),
      ...(e.history ? { history: e.history.map((h) => ({ status: h.status, reason: h.reason ?? null, at: h.at.toISOString() })) } : {}),
    };
  }
}
