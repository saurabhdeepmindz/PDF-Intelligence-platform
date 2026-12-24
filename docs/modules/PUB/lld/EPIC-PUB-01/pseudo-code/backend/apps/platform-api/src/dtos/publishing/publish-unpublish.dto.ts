/**
 * @file    publish-unpublish.dto.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The answer shapes of publishing. In plain words: what a publish or unpublish call returns.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/dtos/publishing/publish-unpublish.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-04
 */


import type { PublicationAnswer } from '@pdf/publishing';

const iso = (d: Date | null): string | null => (d ? d.toISOString() : null);

export const PublishUnpublishDto = {
  /** The answer to a publish or an unpublish: the state, the version and revision published, who and when, and whether this call changed anything. */
  toPublication(a: PublicationAnswer): Record<string, unknown> {
    return {
      id: a.documentId, document_id: a.documentId, status: a.status, published: a.status === 'published', version: a.version, revision: a.revision, note: a.note,
      published_by: a.publishedBy, published_at: iso(a.publishedAt), unpublished_by: a.unpublishedBy, unpublished_at: iso(a.unpublishedAt), expired_at: iso(a.expiredAt), changed: a.changed,
    };
  },
};
