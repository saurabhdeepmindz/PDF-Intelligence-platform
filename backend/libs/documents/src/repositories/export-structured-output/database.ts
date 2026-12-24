/**
 * @file    database.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The PostgreSQL store of exports. In plain words: the only code that reads and writes the export records; every read names the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/repositories/export-structured-output/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { ExportRow, ExportsRepository } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class PrismaExportsRepository implements ExportsRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(row: ExportRow, assemble = false): Promise<ExportRow> {
    if (!assemble) return this.db.documentExport.create({ data: { ...row, assemblyNo: null, draft: row.draft ?? false } });
    for (let attempt = 0; attempt < 5; attempt++) {
      const top = await this.db.documentExport.aggregate({ where: { tenantId: row.tenantId, documentId: row.documentId }, _max: { assemblyNo: true } });
      try {
        return await this.db.documentExport.create({ data: { ...row, assemblyNo: (top._max.assemblyNo ?? 0) + 1, draft: row.draft ?? false } });
      } catch (e) {
        if ((e as { code?: string }).code !== 'P2002') throw e;
      }
    }
    throw new Error('INTERNAL');
  }

  async find(tenantId: string, documentId: string, id: string): Promise<ExportRow | undefined> {
    if (!UUID.test(documentId) || !UUID.test(id)) return undefined;
    return (await this.db.documentExport.findFirst({ where: { id, tenantId, documentId } })) ?? undefined;
  }
}
