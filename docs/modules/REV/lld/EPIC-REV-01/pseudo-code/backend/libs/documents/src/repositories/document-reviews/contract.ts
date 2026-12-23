/**
 * @file    contract.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * What the store of reviews must do. In plain words: keep the working draft of the review of a document, one per document and tenant, and give it back only to the tenant it belongs to.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/repositories/document-reviews/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-001
 * @ac       AC-REV-01
 * @contract API-REV-02
 * @subtask  ST-REV01-001-BE-03
 */


import type { DraftSummary, ReviewNode } from '../../review/draft';

export type ReviewStatus = 'open' | 'in_progress' | 'returned' | 'approved';
export interface ReviewRow {
  /** The review of a document has the identifier of the document. */
  id: string; tenantId: string; documentId: string; version: number; structureVersion: number | null;
  status: ReviewStatus; revision: number; nodes: ReviewNode[]; summary: DraftSummary;
  openedBy: string; claimedBy: string | null; claimedAt: Date | null; assignedTo: string | null;
  createdAt: Date; updatedAt: Date;
}
export type NewReview = Pick<ReviewRow, 'id' | 'tenantId' | 'documentId' | 'version' | 'structureVersion' | 'nodes' | 'summary' | 'openedBy'>;

export interface ReviewsRepository {
  /** The review of this tenant for this document, or nothing (also when it belongs to another tenant). */
  find(tenantId: string, documentId: string): Promise<ReviewRow | undefined>;
  /** Opens the review; when two callers open it at once, the first one wins and both get it. */
  open(row: NewReview): Promise<{ row: ReviewRow; created: boolean }>;
}
