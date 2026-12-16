/**
 * @file    in-memory-portal-pages.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * A portal page store in memory for tests.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-008
 * @ac       AC-DEV-24, AC-SEC-PADM-20-01, AC-SEC-PADM-20-02, AC-SEC-PADM-20-03, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05
 * @contract API-DEV-03, API-DEV-04
 * @subtask  ST-DEV01-008-BE-03
 */


import type { DeveloperPortalDocsRepository, Page, PageRow, Paged } from '../repositories/developer-portal-docs';

/** InMemoryPortalPages: pages kept in a list, same answers as the database store. */
export class InMemoryPortalPages implements DeveloperPortalDocsRepository {
  pages: PageRow[] = [
    { pageId: 'getting-started', section: 'guide', title: 'Getting started', body: 'First draft.', appliesToVersion: 'v1', updatedAt: new Date('2026-12-16T00:00:00Z') },
    { pageId: 'sandbox', section: 'sandbox', title: 'Sandbox', body: 'First draft.', appliesToVersion: 'v1', updatedAt: new Date('2026-12-16T00:00:00Z') },
  ];

  async list(p: Page): Promise<Paged<PageRow>> {
    let start = 0;
    if (p.cursor) {
      const at = this.pages.findIndex((x) => x.pageId === Buffer.from(p.cursor as string, 'base64url').toString('utf8'));
      if (at < 0) throw new Error('CURSOR_INVALID');
      start = at + 1;
    }
    const items = this.pages.slice(start, start + p.limit);
    const more = start + p.limit < this.pages.length;
    return { items, nextCursor: more ? Buffer.from(items[items.length - 1].pageId).toString('base64url') : undefined };
  }

  async update(o: { pageId: string; title: string; body: string; appliesToVersion: string; actorId: string }): Promise<PageRow | undefined> {
    const at = this.pages.findIndex((x) => x.pageId === o.pageId);
    if (at < 0) return undefined;
    this.pages[at] = { ...this.pages[at], title: o.title, body: o.body, appliesToVersion: o.appliesToVersion, updatedAt: new Date(), updatedBy: o.actorId };
    return this.pages[at];
  }
}
