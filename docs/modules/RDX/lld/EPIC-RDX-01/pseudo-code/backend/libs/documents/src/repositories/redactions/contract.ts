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


export type ItemDecision = 'proposed' | 'approved' | 'rejected';
export interface RedactionItem {
  id: string; type: string; page: number; blockId: string; start: number; end: number; confidence: number;
  level: 'high' | 'medium' | 'low'; needsReview: boolean; preview: string; decision: ItemDecision;
  /** Who found it: the detection or a person. */
  source: 'detected' | 'person'; decidedBy?: string; decidedAt?: Date;
}
export interface RedactionRow {
  id: string; tenantId: string; documentId: string; version: number; status: 'proposed' | 'applying' | 'applied'; itemCount: number; flagged: number;
  truncated: boolean; createdBy: string; createdAt: Date; items: RedactionItem[];
  appliedVersion?: number; appliedBy?: string; appliedAt?: Date;
}
export interface Decision { id: string; decision: ItemDecision; by: string; at: Date }
export interface RedactionsRepository {
  /** Keep a proposal and all its items in one transaction; a failure keeps none. */
  save(row: RedactionRow): Promise<RedactionRow>;
  /** The proposal of this document and tenant, or nothing (also for another tenant's identifier or text that is no identifier). */
  find(tenantId: string, documentId: string, id: string): Promise<RedactionRow | undefined>;
  /** Add finds chosen by a person to a proposal that is still open; nothing when the proposal is not found or no longer open. */
  addItems(tenantId: string, documentId: string, id: string, items: RedactionItem[]): Promise<RedactionRow | undefined>;
  /** Set the decision of finds of an open proposal, all or none; nothing when the proposal is not found or no longer open. */
  decide(tenantId: string, documentId: string, id: string, changes: Decision[]): Promise<RedactionRow | undefined>;
  /** Take the right to apply an open proposal (only one caller gets it); false when it is not open. */
  claim(tenantId: string, documentId: string, id: string): Promise<boolean>;
  /** Give the claim back after a failure. */
  release(tenantId: string, documentId: string, id: string): Promise<void>;
  /** Close a claimed proposal as applied, with the new version of the document. */
  finish(tenantId: string, documentId: string, id: string, applied: { version: number; by: string; at: Date }): Promise<RedactionRow | undefined>;
}
