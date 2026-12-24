/**
 * @file    in-memory-publications.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * A publications repository in memory, for the tests. In plain words: the same behaviour as the database one, without a database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/testing/in-memory-publications.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-03
 */


import type { PublicationChange, PublicationRow, PublicationsRepository } from '../repositories/publish-unpublish';

export class InMemoryPublications implements PublicationsRepository {
  readonly store = new Map<string, PublicationRow>();

  async find(tenantId: string, documentId: string): Promise<PublicationRow | undefined> {
    const r = this.store.get(documentId);
    return r && r.tenantId === tenantId ? r : undefined;
  }

  async save(c: PublicationChange, read: PublicationRow | undefined): Promise<PublicationRow | undefined> {
    const had = this.store.get(c.documentId);
    if (!!had !== !!read || (had && read && (had.status !== read.status || had.version !== read.version || had.revision !== read.revision))) return undefined;
    const { documentId, ...data } = c;
    const row: PublicationRow = { ...data, id: documentId, documentId, expiredAt: c.status === 'published' ? null : had?.expiredAt ?? null, createdAt: had?.createdAt ?? new Date(), updatedAt: new Date() };
    this.store.set(documentId, row);
    return row;
  }
}
