/**
 * @file    contract.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The contract of the feedback store. In plain words: what the service may ask of the store and nothing else.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-items/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-002
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-01
 * @subtask  ST-FBK01-002-BE-03
 */


export interface FeedbackItemRow {
  id: string; tenantId: string; documentId: string; version: number;
  anchorKind: string; sectionId: string | null; blockId: string | null; start: number | null; end: number | null; quote: string | null; page: number | null;
  typeKey: string; body: string; status: string; visibility: string; authorId: string; createdAt: Date;
}
export interface FeedbackItemsRepository {
  insert(row: FeedbackItemRow): Promise<FeedbackItemRow>;
  find(tenantId: string, id: string): Promise<FeedbackItemRow | undefined>;
}
