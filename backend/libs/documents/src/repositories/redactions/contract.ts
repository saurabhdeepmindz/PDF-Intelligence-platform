/**
 * @file    contract.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The contract of the store of redactions. In plain words: what is kept for a proposal of redaction and its items (never the text found, only its place and a hidden preview); every read carries the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/redactions/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-03
 */


export type ItemDecision = 'proposed';
export interface RedactionItem {
  id: string; type: string; page: number; blockId: string; start: number; end: number; confidence: number;
  level: 'high' | 'medium' | 'low'; needsReview: boolean; preview: string; decision: ItemDecision;
}
export interface RedactionRow {
  id: string; tenantId: string; documentId: string; version: number; status: 'proposed'; itemCount: number; flagged: number;
  truncated: boolean; createdBy: string; createdAt: Date; items: RedactionItem[];
}
export interface RedactionsRepository {
  /** Keep a proposal and all its items in one transaction; a failure keeps none. */
  save(row: RedactionRow): Promise<RedactionRow>;
  /** The proposal of this document and tenant, or nothing (also for another tenant's identifier or text that is no identifier). */
  find(tenantId: string, documentId: string, id: string): Promise<RedactionRow | undefined>;
}
