/**
 * @file    database.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The database side of the store of data-subject requests. In plain words: the only code that reads and writes the table; every query carries the tenant and uses parameters.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/data-subject-requests/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-006
 * @ac       AC-RDX-24, AC-RDX-25, AC-RDX-26, AC-RDX-27, AC-RDX-28, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-53, API-DOC-54, API-DOC-55
 * @subtask  ST-RDX01-006-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { SubjectRequestRow, SubjectRequestsRepository, SubjectResult } from './contract';

type Stored = Omit<SubjectRequestRow, 'results'> & { results: unknown };
const out = (r: Stored): SubjectRequestRow => ({ ...r, results: r.results as SubjectResult[] });

export class PrismaSubjectRequestsRepository implements SubjectRequestsRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(row: SubjectRequestRow): Promise<SubjectRequestRow> {
    return out(await this.db.subjectRequest.create({ data: { ...row, results: row.results as unknown as object } }));
  }

  async find(tenantId: string, id: string): Promise<SubjectRequestRow | undefined> {
    const r = await this.db.subjectRequest.findFirst({ where: { tenantId, id } });
    return r ? out(r) : undefined;
  }

  async list(tenantId: string): Promise<SubjectRequestRow[]> {
    return (await this.db.subjectRequest.findMany({ where: { tenantId }, orderBy: [{ receivedAt: 'desc' }, { id: 'asc' }], take: 100 })).map(out);
  }
}
