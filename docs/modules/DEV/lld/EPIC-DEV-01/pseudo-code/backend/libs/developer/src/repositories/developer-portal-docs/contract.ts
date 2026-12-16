/**
 * @file    contract.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * What the portal page store must do. In plain words: list pages, find one, change one.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/repositories/developer-portal-docs/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-008
 * @ac       AC-DEV-24, AC-SEC-PADM-20-01, AC-SEC-PADM-20-02, AC-SEC-PADM-20-03, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05
 * @contract API-DEV-03, API-DEV-04
 * @subtask  ST-DEV01-008-BE-03
 */


export interface PageRow { pageId: string; section: string; title: string; body: string; appliesToVersion: string; updatedAt: Date; updatedBy?: string }
export interface Page { limit: number; cursor?: string }
export interface Paged<T> { items: T[]; nextCursor?: string }

/** DeveloperPortalDocsRepository: the only code that touches the portal_pages table (rule B5). */
export interface DeveloperPortalDocsRepository {
  list(p: Page): Promise<Paged<PageRow>>;
  /** Changes title, body and version of an existing page; undefined when the page does not exist. */
  update(o: { pageId: string; title: string; body: string; appliesToVersion: string; actorId: string }): Promise<PageRow | undefined>;
}
