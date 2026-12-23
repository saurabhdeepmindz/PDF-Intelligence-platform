/**
 * @file    review-routes.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * The routes of the human review of documents. In plain words: which address and method reach which call.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/apps/platform-api/src/http/review-routes.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-001
 * @ac       AC-REV-01
 * @contract API-REV-02
 * @subtask  ST-REV01-001-BE-01
 */


export type ReviewTarget = 'listQueue' | 'correctExtraction' | 'getHistory' | 'approveReview' | 'rejectReview' | 'getReview' | 'editNode' | 'operateNodes';
const ID = '([^/]+)';

export const REVIEW_ROUTES: ReadonlyArray<{ method: string; pattern: RegExp; target: ReviewTarget; param?: string; param2?: string }> = [
  { method: 'GET', pattern: /^\/api\/v1\/reviews\/queue$/, target: 'listQueue' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/reviews/${ID}$`), target: 'getReview', param: 'review_id' },
  { method: 'PATCH', pattern: new RegExp(`^/api/v1/reviews/${ID}/nodes/${ID}$`), target: 'editNode', param: 'review_id', param2: 'node_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/reviews/${ID}/node-operations$`), target: 'operateNodes', param: 'review_id' },
  { method: 'PATCH', pattern: new RegExp(`^/api/v1/reviews/${ID}/extractions/${ID}$`), target: 'correctExtraction', param: 'review_id', param2: 'extraction_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/reviews/${ID}/history$`), target: 'getHistory', param: 'review_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/reviews/${ID}/approve$`), target: 'approveReview', param: 'review_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/reviews/${ID}/reject$`), target: 'rejectReview', param: 'review_id' },
];
