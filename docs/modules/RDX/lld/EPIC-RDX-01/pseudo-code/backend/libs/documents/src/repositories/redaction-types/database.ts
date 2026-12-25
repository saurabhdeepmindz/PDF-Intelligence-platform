/**
 * @file    database.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The database side of the store of the data types of a tenant. In plain words: the only code that reads and writes the table of these types; every query carries the tenant and uses parameters.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/redaction-types/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { RedactionTypeRow, RedactionTypesRepository } from './contract';

export class PrismaRedactionTypesRepository implements RedactionTypesRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(row: RedactionTypeRow): Promise<RedactionTypeRow> {
    try {
      return await this.db.redactionType.create({ data: row });
    } catch (e) {
      if ((e as { code?: string }).code === 'P2002') throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'name', problem: 'is already used by a type of this tenant' }] });
      throw e;
    }
  }

  async list(tenantId: string): Promise<RedactionTypeRow[]> {
    return this.db.redactionType.findMany({ where: { tenantId }, orderBy: [{ name: 'asc' }, { id: 'asc' }], take: 100 });
  }
}
