/**
 * @file    in-memory-exports.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * A stand-in store of exports for tests. In plain words: keeps exports in memory with the same rules as the database store.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/testing/in-memory-exports.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-03
 */


import type { ExportRow, ExportsRepository } from '../repositories/export-structured-output';

export class InMemoryExports implements ExportsRepository {
  readonly rows: ExportRow[] = [];
  async save(row: ExportRow, assemble = false): Promise<ExportRow> {
    const numbers = this.rows.filter((r) => r.tenantId === row.tenantId && r.documentId === row.documentId).map((r) => r.assemblyNo ?? 0);
    const saved = { ...row, assemblyNo: assemble ? Math.max(0, ...numbers) + 1 : null, draft: row.draft ?? false };
    this.rows.push(saved);
    return { ...saved };
  }
  async find(tenantId: string, documentId: string, id: string): Promise<ExportRow | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId && x.documentId === documentId);
    return r ? { ...r } : undefined;
  }
}
