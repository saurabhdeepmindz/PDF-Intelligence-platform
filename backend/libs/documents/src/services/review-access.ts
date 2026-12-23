/**
 * @file    review-access.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * The way into a review. In plain words: finds the review of a document of the caller's own tenant and only that tenant; any other value is not found, and a refusal is recorded by its code only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/services/review-access.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-002
 * @ac       AC-REV-04, AC-SEC-REV-01
 * @contract API-REV-03
 * @subtask  ST-REV01-002-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { ReviewRow, ReviewsRepository } from '../repositories/document-reviews';
import type { DocumentRow } from '../repositories/single-file-upload';
import { refusing } from './content-refusal';
import { REVIEW_ROLES, UUID } from './review-structure.service';

export interface ReviewDeps { documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> }; reviews: ReviewsRepository; audit: AuditPort }
/** How long a reviewer keeps an item after the last change; after that another reviewer can take it. */
export const CLAIM_MINUTES = 30;

/** The review of the path (review_id is the document_id) when it is the caller's own and has been opened; anything else is not found. */
export async function ownReview(d: ReviewDeps, caller: Caller, params: unknown): Promise<ReviewRow> {
  if (!REVIEW_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
  return refusing(d.audit, caller, async () => {
    const id = (params as Record<string, unknown> | undefined)?.review_id;
    const doc = typeof id === 'string' && UUID.test(id) ? await d.documents.find(caller.tenantId, id.toLowerCase()) : undefined;
    if (!doc || doc.tenantId !== caller.tenantId) throw new Error('NOT_FOUND');
    const row = await d.reviews.find(caller.tenantId, doc.id);
    if (!row) throw new Error('NOT_FOUND');
    return row;
  });
}

/** Whether somebody else holds the item right now. */
export function heldByAnother(row: ReviewRow, caller: Caller, now: Date): boolean {
  return !!row.claimedBy && row.claimedBy !== caller.userId && !!row.claimedAt && now.getTime() - row.claimedAt.getTime() < CLAIM_MINUTES * 60000;
}
