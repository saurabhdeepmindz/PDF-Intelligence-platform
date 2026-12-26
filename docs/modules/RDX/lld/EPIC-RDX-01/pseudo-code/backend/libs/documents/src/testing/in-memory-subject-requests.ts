/**
 * @file    in-memory-subject-requests.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * In-memory store of data-subject requests, for tests of the services. In plain words: the same rules as the database store (the tenant on every read, newest first).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/testing/in-memory-subject-requests.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-006
 * @ac       AC-RDX-24, AC-RDX-25, AC-RDX-26, AC-RDX-27, AC-RDX-28, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-53, API-DOC-54, API-DOC-55
 * @subtask  ST-RDX01-006-BE-03
 */


import type { SubjectRequestRow, SubjectRequestsRepository } from '../repositories/data-subject-requests';

export class InMemorySubjectRequests implements SubjectRequestsRepository {
  readonly rows: SubjectRequestRow[] = [];
  async save(row: SubjectRequestRow): Promise<SubjectRequestRow> { this.rows.push({ ...row }); return { ...row }; }
  async find(tenantId: string, id: string): Promise<SubjectRequestRow | undefined> { const r = this.rows.find((x) => x.tenantId === tenantId && x.id === id); return r ? { ...r } : undefined; }
  async list(tenantId: string): Promise<SubjectRequestRow[]> { return this.rows.filter((r) => r.tenantId === tenantId).sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime()).slice(0, 100).map((r) => ({ ...r })); }
}
