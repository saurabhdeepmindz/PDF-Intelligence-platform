/**
 * @file    database.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The database side of the store of trusted authorities. In plain words: the only code that reads and writes the table; every query carries the tenant and uses parameters.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/trusted-authorities/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-11, AC-RDX-12, AC-RDX-13, AC-RDX-14, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-30, API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { TrustedAuthoritiesRepository, TrustedAuthorityRow } from './contract';

export class PrismaTrustedAuthoritiesRepository implements TrustedAuthoritiesRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(row: TrustedAuthorityRow): Promise<TrustedAuthorityRow> {
    try {
      return await this.db.trustedAuthority.create({ data: row });
    } catch (e) {
      if ((e as { code?: string }).code === 'P2002') throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'name', problem: 'or its certificate is already kept for this tenant' }] });
      throw e;
    }
  }

  async list(tenantId: string): Promise<TrustedAuthorityRow[]> {
    return this.db.trustedAuthority.findMany({ where: { tenantId }, orderBy: [{ name: 'asc' }, { id: 'asc' }], take: 100 });
  }

  async remove(tenantId: string, id: string): Promise<boolean> {
    return (await this.db.trustedAuthority.deleteMany({ where: { tenantId, id } })).count > 0;
  }
}
