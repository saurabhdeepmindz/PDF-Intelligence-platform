/**
 * @file    scheduled-publishing-expiry.dto.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The answer shape of the schedule route. In plain words: what a change of the schedule returns.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/dtos/publishing/scheduled-publishing-expiry.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-008
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-13
 * @subtask  ST-PUB01-008-BE-04
 */


import type { ScheduleAnswer } from '@pdf/publishing';

const iso = (d: Date | null): string | null => (d ? d.toISOString() : null);

export const ScheduledPublishingExpiryDto = {
  /** The schedule of a document: the times in the time zone of the tenant and as exact moments (UTC), who set it and when, the state of the publication and whether this call changed anything. */
  toSchedule(a: ScheduleAnswer): Record<string, unknown> {
    return { id: a.documentId, document_id: a.documentId, time_zone: a.timeZone, publish_at: a.publishAt, publish_at_utc: iso(a.publishAtUtc), expire_at: a.expireAt, expire_at_utc: iso(a.expireAtUtc), status: a.status, set_by: a.setBy, set_at: iso(a.setAt), changed: a.changed };
  },
};
