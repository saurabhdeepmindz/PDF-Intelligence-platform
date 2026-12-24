/**
 * @file    audience-access-rules.dto.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The answer shape of the audience routes. In plain words: what a read or a change of audience returns.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/dtos/publishing/audience-access-rules.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-002
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-11, API-REV-12
 * @subtask  ST-PUB01-002-BE-04
 */


import type { AudienceAnswer } from '@pdf/publishing';

export const AudienceAccessRulesDto = {
  /** The audience of a document: the mode (all or selected), the roles and groups, who set it and when, whether the document is published now, and whether this call changed anything. */
  toAudience(a: AudienceAnswer): Record<string, unknown> {
    return { id: a.documentId, document_id: a.documentId, mode: a.mode, roles: [...a.roles], groups: [...a.groups], set_by: a.setBy, set_at: a.setAt ? a.setAt.toISOString() : null, published: a.published, changed: a.changed };
  },
};
