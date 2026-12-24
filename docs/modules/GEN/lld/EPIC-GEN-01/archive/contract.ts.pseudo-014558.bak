/**
 * @file    contract.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The store of exports. In plain words: what is kept about each export (document, format, version, size, who and when) and how it is read; the file itself is kept in the document storage.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/repositories/export-structured-output/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-03
 */


export interface ExportRow {
  id: string; tenantId: string; documentId: string; format: string;
  version: number; revision: number | null; source: string; nodeCount: number;
  fileName: string; contentType: string; sizeBytes: number; sha256: string; storageKey: string;
  createdBy: string; createdAt: Date;
}
export interface ExportsRepository {
  /** Keep a new export. */
  save(row: ExportRow): Promise<ExportRow>;
  /** The export of this tenant and document, or nothing (also for another tenant or another document). */
  find(tenantId: string, documentId: string, id: string): Promise<ExportRow | undefined>;
}
