/**
 * @file    database.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Portal pages in PostgreSQL. In plain words: pages are read in order of their name and changed one at a time.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/repositories/developer-portal-docs/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DEV01-008
 * @ac       AC-DEV-24, AC-SEC-PADM-20-01, AC-SEC-PADM-20-02, AC-SEC-PADM-20-03, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05
 * @contract API-DEV-03, API-DEV-04
 * @subtask  ST-DEV01-008-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { DeveloperPortalDocsRepository, Page, PageRow, Paged } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Data = { id: string; pageId: string; section: string; title: string; body: string; appliesToVersion: string; updatedAt: Date; updatedBy: string | null };
const row = (r: Data): PageRow => ({ pageId: r.pageId, section: r.section, title: r.title, body: r.body, appliesToVersion: r.appliesToVersion, updatedAt: r.updatedAt, updatedBy: r.updatedBy ?? undefined });

/** PrismaDeveloperPortalDocsRepository. */
export class PrismaDeveloperPortalDocsRepository implements DeveloperPortalDocsRepository {
  constructor(private readonly db: PrismaClient) {}

  async list(p: Page): Promise<Paged<PageRow>> {
    let after = {};
    if (p.cursor) {
      const id = Buffer.from(p.cursor, 'base64url').toString('utf8');
      if (!UUID.test(id)) throw new Error('CURSOR_INVALID');
      after = { cursor: { id }, skip: 1 };
    }
    const rows = await this.db.portalPage.findMany({ orderBy: [{ pageId: 'asc' }], take: p.limit + 1, ...after });
    const items = rows.slice(0, p.limit);
    return { items: items.map(row), nextCursor: rows.length > p.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async update(o: { pageId: string; title: string; body: string; appliesToVersion: string; actorId: string }): Promise<PageRow | undefined> {
    const done = await this.db.portalPage.updateMany({ where: { pageId: o.pageId }, data: { title: o.title, body: o.body, appliesToVersion: o.appliesToVersion, updatedAt: new Date(), updatedBy: o.actorId } });
    if (done.count === 0) return undefined;
    const found = await this.db.portalPage.findUnique({ where: { pageId: o.pageId } });
    return found ? row(found) : undefined;
  }
}
