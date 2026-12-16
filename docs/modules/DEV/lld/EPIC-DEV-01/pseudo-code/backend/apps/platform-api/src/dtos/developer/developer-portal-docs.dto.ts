/**
 * @file    developer-portal-docs.dto.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * The shape of the portal page answers.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/dtos/developer/developer-portal-docs.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-008
 * @ac       AC-DEV-24, AC-SEC-PADM-20-01, AC-SEC-PADM-20-02, AC-SEC-PADM-20-03, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05
 * @contract API-DEV-03, API-DEV-04
 * @subtask  ST-DEV01-008-BE-04
 */


import type { PageView } from '@pdf/developer';

/** DeveloperPortalDocsDto: one response shape per contract. */
export class DeveloperPortalDocsDto {
  static toPage(p: PageView): Record<string, unknown> {
    return { page_id: p.pageId, section: p.section, title: p.title, body: p.body, applies_to_version: p.appliesToVersion, updated_at: p.updatedAt.toISOString() };
  }
}
