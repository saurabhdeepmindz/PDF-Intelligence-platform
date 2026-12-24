/**
 * @file    export-structured-output.dto.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The answer of an export. In plain words: the export record in the shape of the contract (document, format, version, size, name, who and when); the place the file is kept never leaves the server.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/apps/platform-api/src/dtos/generation/export-structured-output.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-04
 */


import type { ExportRow } from '@pdf/documents';

export const ExportStructuredOutputDto = {
  /** One export: what it was made from and how to fetch the file. */
  toExport(r: ExportRow): Record<string, unknown> {
    return {
      id: r.id, document_id: r.documentId, format: r.format, version: r.version, review_revision: r.revision, content_source: r.source, section_count: r.nodeCount,
      file_name: r.fileName, content_type: r.contentType, size_bytes: r.sizeBytes, sha256: r.sha256, created_by: r.createdBy, created_at: r.createdAt.toISOString(),
      status: 'completed', unconverted: r.unconverted ?? [], assembled: r.assemblyNo !== null && r.assemblyNo !== undefined, assembly_number: r.assemblyNo ?? null, draft: r.draft ?? false,
      file_path: `/api/v1/documents/${r.documentId}/exports/${r.id}/file`,
    };
  },
};
