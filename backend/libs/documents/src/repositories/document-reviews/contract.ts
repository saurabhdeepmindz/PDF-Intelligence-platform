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
 * @story    US-REV01-001, US-REV01-004
 * @ac       AC-REV-01, AC-REV-16
 * @contract API-REV-02, API-REV-01
 * @subtask  ST-REV01-001-BE-03
 */


import type { DraftSummary, ReviewNode } from '../../review/draft';

export type ReviewStatus = 'open' | 'in_progress' | 'returned' | 'approved';
export interface ReviewRow {
  /** The review of a document has the identifier of the document. */
  id: string; tenantId: string; documentId: string; version: number; structureVersion: number | null;
  status: ReviewStatus; revision: number; nodes: ReviewNode[]; summary: DraftSummary;
  openedBy: string; claimedBy: string | null; claimedAt: Date | null; assignedTo: string | null;
  /** How many levels of approval have been given in this round (0 when none; a change to the draft or a return starts the round again). */
  approvalLevel: number;
  createdAt: Date; updatedAt: Date;
}
export type NewReview = Pick<ReviewRow, 'id' | 'tenantId' | 'documentId' | 'version' | 'structureVersion' | 'nodes' | 'summary' | 'openedBy'>;

export type EventKind = 'edit_node' | 'node_operation' | 'approve' | 'return' | 'undo' | 'correct_extraction';
/** The kinds of extracted content a reviewer corrects: a table, a form field or a key-value pair. */
export type ExtractionKind = 'table' | 'field' | 'pair';
/** The correction of one extraction: the machine value kept as it was, the corrected value, and who verified it and when. */
export interface ReviewCorrectionRow { id: string; tenantId: string; reviewId: string; extractionId: string; kind: ExtractionKind; original: Record<string, unknown>; current: Record<string, unknown>; verifiedBy: string; verifiedAt: Date }
export type NewCorrection = Pick<ReviewCorrectionRow, 'extractionId' | 'kind' | 'original' | 'current' | 'verifiedBy'>;
/** One decision of an approver: the level, approved or returned, who, the reason (for a return) and the revision it was given on. */
export interface ReviewApprovalRow { id: string; tenantId: string; reviewId: string; level: number; decision: 'approved' | 'returned'; actorId: string; reason: string | null; revision: number; at: Date }
export type NewApproval = Pick<ReviewApprovalRow, 'level' | 'decision' | 'actorId' | 'reason'>;
/** One change made during a review: who made it, what it was (the values before and after) and when. `seq` is the revision of the review after the change. */
export interface ReviewEventRow { id: string; tenantId: string; reviewId: string; seq: number; actorId: string; kind: EventKind; nodeId: string | null; before: Record<string, unknown>; after: Record<string, unknown>; undoOf: number | null; at: Date }
export type NewReviewEvent = Pick<ReviewEventRow, 'actorId' | 'kind' | 'nodeId' | 'before' | 'after'> & { undoOf?: number | null };
/** The draft after a change, written together with its event in one step, only when the review is still at the revision the caller read. */
export interface ReviewChange { tenantId: string; reviewId: string; expectedRevision: number; nodes: ReviewNode[]; summary: DraftSummary; status: ReviewStatus; claimedBy: string | null; claimedAt: Date | null; event: NewReviewEvent;
  /** The approval level after the change; left as it is when not given. */
  approvalLevel?: number;
  /** A decision to record in the same step. */
  approval?: NewApproval;
  /** A correction to keep in the same step (the machine value is kept from the first correction on). */
  correction?: NewCorrection }

/** A review without its nodes: what the queue shows. */
export type QueueItemRow = Omit<ReviewRow, 'nodes'>;
/** Which reviews of a tenant to list: by status, by lowest confidence at or below a value, oldest first, `limit` of them after the place given. */
export interface QueueFilter { status?: ReviewStatus; maxConfidence?: number; limit: number; after?: { at: Date; id: string } }

export interface ReviewsRepository {
  /** The reviews of this tenant, oldest first, one page (without their nodes). */
  queue(tenantId: string, f: QueueFilter): Promise<QueueItemRow[]>;
  /** The changes of a review, newest first: `limit` of them with a revision below `before`. */
  history(tenantId: string, reviewId: string, f: { limit: number; before?: number }): Promise<ReviewEventRow[]>;
  /** One change of a review, by its revision. */
  eventAt(tenantId: string, reviewId: string, seq: number): Promise<ReviewEventRow | undefined>;
  /** The revisions of the changes that were undone. */
  undone(tenantId: string, reviewId: string): Promise<number[]>;
  /** The corrections of a review, by extraction. */
  corrections(tenantId: string, reviewId: string): Promise<ReviewCorrectionRow[]>;
  /** The decisions of the approvers of a review, oldest first. */
  approvals(tenantId: string, reviewId: string): Promise<ReviewApprovalRow[]>;
  /** How many reviews of this tenant are in each status. */
  counts(tenantId: string): Promise<Record<ReviewStatus, number>>;
  /** The review of this tenant for this document, or nothing (also when it belongs to another tenant). */
  find(tenantId: string, documentId: string): Promise<ReviewRow | undefined>;
  /** Opens the review; when two callers open it at once, the first one wins and both get it. */
  open(row: NewReview): Promise<{ row: ReviewRow; created: boolean }>;
  /** Saves the change and its event in one transaction and raises the revision by one; gives nothing when the review was changed by someone else meanwhile (nothing is written then). */
  change(c: ReviewChange): Promise<ReviewRow | undefined>;
}
