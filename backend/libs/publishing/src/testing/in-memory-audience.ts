/**
 * @file    in-memory-audience.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * An audience repository in memory, for the tests. In plain words: the same behaviour as the database one, without a database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/testing/in-memory-audience.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-002
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-11, API-REV-12
 * @subtask  ST-PUB01-002-BE-03
 */


import type { AudienceChange, AudienceRepository, AudienceRow } from '../repositories/audience-access-rules';

export class InMemoryAudience implements AudienceRepository {
  readonly store = new Map<string, AudienceRow>();
  /** The documents that are published, for the `published` flag (the publication store of a test sets it). */
  readonly publishedIds = new Set<string>();

  async find(tenantId: string, documentId: string): Promise<AudienceRow | undefined> {
    const r = this.store.get(documentId);
    return r && r.tenantId === tenantId ? { ...r, published: this.publishedIds.has(documentId) } : undefined;
  }

  async save(c: AudienceChange): Promise<AudienceRow> {
    const row: AudienceRow = { tenantId: c.tenantId, documentId: c.documentId, mode: c.mode, roles: c.roles, groups: c.groups, setBy: c.setBy, setAt: c.setAt, published: this.publishedIds.has(c.documentId) };
    this.store.set(c.documentId, row);
    return row;
  }
}
