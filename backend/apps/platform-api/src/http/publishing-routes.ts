/**
 * @file    publishing-routes.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The routes of publishing. In plain words: which address and method reach which call.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/http/publishing-routes.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-01
 */


export type PublishingTarget = 'publishDocument' | 'unpublishDocument' | 'getAudience' | 'setAudience' | 'setSchedule' | 'getControls' | 'setControls' | 'getPublished' | 'getPublishedFile';
const ID = '([^/]+)';

export const PUBLISHING_ROUTES: ReadonlyArray<{ method: string; pattern: RegExp; target: PublishingTarget; param?: string }> = [
  { method: 'POST', pattern: new RegExp(`^/api/v1/reviews/${ID}/publish$`), target: 'publishDocument', param: 'review_id' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/reviews/${ID}/unpublish$`), target: 'unpublishDocument', param: 'review_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/reviews/${ID}/audience$`), target: 'getAudience', param: 'review_id' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/reviews/${ID}/audience$`), target: 'setAudience', param: 'review_id' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/reviews/${ID}/schedule$`), target: 'setSchedule', param: 'review_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/reviews/${ID}/controls$`), target: 'getControls', param: 'review_id' },
  { method: 'PUT', pattern: new RegExp(`^/api/v1/reviews/${ID}/controls$`), target: 'setControls', param: 'review_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/published/${ID}$`), target: 'getPublished', param: 'document_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/published/${ID}/file$`), target: 'getPublishedFile', param: 'document_id' },
];
