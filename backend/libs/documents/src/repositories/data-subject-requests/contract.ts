/**
 * @file    contract.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The contract of the store of data-subject requests. In plain words: what is kept of a request (its kind, status, dates, counts and where the data was found); the value looked for is never kept.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/data-subject-requests/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-006
 * @ac       AC-RDX-24, AC-RDX-25, AC-RDX-26, AC-RDX-27, AC-RDX-28, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-53, API-DOC-54, API-DOC-55
 * @subtask  ST-RDX01-006-BE-03
 */


export interface SubjectResult { documentId: string; title: string; version: number; occurrences: number; pages: number[]; newVersion: number | null }
export interface SubjectRequestRow {
  id: string; tenantId: string; kind: string; status: string; reference: string | null; purpose: string | null; identifierLength: number;
  receivedAt: Date; dueAt: Date; completedAt: Date | null; documentsScanned: number; documentsMatched: number; occurrences: number; versionsMade: number;
  truncated: boolean; failure: string | null; results: SubjectResult[]; createdBy: string;
}
export interface SubjectRequestsRepository {
  save(row: SubjectRequestRow): Promise<SubjectRequestRow>;
  find(tenantId: string, id: string): Promise<SubjectRequestRow | undefined>;
  /** The newest requests of this tenant (at most 100). */
  list(tenantId: string): Promise<SubjectRequestRow[]>;
}
