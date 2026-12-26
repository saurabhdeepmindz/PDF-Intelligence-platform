/**
 * @file    database.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The database side of the store of signing identities. In plain words: the only code that reads and writes the table; every query carries the tenant and uses parameters.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/signing-identities/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { SigningIdentitiesRepository, SigningIdentityRow } from './contract';

export class PrismaSigningIdentitiesRepository implements SigningIdentitiesRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(row: SigningIdentityRow): Promise<SigningIdentityRow> {
    try {
      return await this.db.signingIdentity.create({ data: row });
    } catch (e) {
      if ((e as { code?: string }).code === 'P2002') throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'name', problem: 'or its certificate is already kept for this tenant' }] });
      throw e;
    }
  }

  async list(tenantId: string): Promise<SigningIdentityRow[]> {
    return this.db.signingIdentity.findMany({ where: { tenantId }, orderBy: [{ name: 'asc' }, { id: 'asc' }], take: 100 });
  }

  async find(tenantId: string, id: string): Promise<SigningIdentityRow | undefined> {
    return (await this.db.signingIdentity.findFirst({ where: { tenantId, id } })) ?? undefined;
  }

  async remove(tenantId: string, id: string): Promise<boolean> {
    return (await this.db.signingIdentity.deleteMany({ where: { tenantId, id } })).count > 0;
  }
}
