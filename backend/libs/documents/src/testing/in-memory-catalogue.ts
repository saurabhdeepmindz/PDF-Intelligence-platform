/**
 * @file    in-memory-catalogue.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * A stand-in for the catalogue store, for tests: the same filters, sorts and cursor as the database one.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-004
 * @ac       AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-06, API-DOC-07
 * @subtask  ST-DOC01-004-BE-03
 */


import { SORTS, encodeCursor } from '../catalogue-rules';
import type { CatalogueQuery } from '../catalogue-rules';
import type { CataloguePage, DocumentCatalogueRepository } from '../repositories/document-catalogue';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { InMemoryDocuments } from './in-memory-documents';

export class InMemoryCatalogue implements DocumentCatalogueRepository {
  constructor(private readonly docs: InMemoryDocuments) {}

  async list(tenantId: string, q: CatalogueQuery): Promise<CataloguePage> {
    const { field, dir } = SORTS[q.sort];
    const val = (r: DocumentRow): string | number => (field === 'createdAt' ? r.createdAt.toISOString() : r[field]);
    const sign = dir === 'desc' ? -1 : 1;
    const text = (r: DocumentRow) => [r.title, r.originalName, r.description, r.externalRef, r.owner].some((s) => s?.toLowerCase().includes(q.q?.toLowerCase() ?? '\u0000'));
    let rows = this.docs.rows.filter((r) => r.tenantId === tenantId && !this.docs.removed.has(r.id) && (!q.status || r.status === q.status) && (!q.tag || r.tags.includes(q.tag)) && (!q.q || text(r)));
    rows = rows.sort((a, b) => (val(a) < val(b) ? -sign : val(a) > val(b) ? sign : a.id < b.id ? -sign : a.id > b.id ? sign : 0));
    if (q.cursor) {
      const c = q.cursor;
      rows = rows.filter((r) => (val(r) < c.v ? -sign : val(r) > c.v ? sign : r.id < c.id ? -sign : r.id > c.id ? sign : 0) > 0);
    }
    const items = rows.slice(0, q.limit);
    const last = items[items.length - 1];
    return { items: items.map((r) => ({ ...r })), nextCursor: rows.length > q.limit && last ? encodeCursor(q.sort, val(last), last.id) : undefined };
  }
}
