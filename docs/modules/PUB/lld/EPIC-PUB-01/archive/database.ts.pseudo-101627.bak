/**
 * @file    database.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The only code that touches PostgreSQL for publications. In plain words: this reads and saves the publication of a document and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/repositories/publish-unpublish/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { PublicationChange, PublicationRow, PublicationsRepository, PublicationStatus } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const rowOf = (r: Omit<PublicationRow, 'status'> & { status: string }): PublicationRow => ({ ...r, status: r.status as PublicationStatus });

export class PrismaPublicationsRepository implements PublicationsRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, documentId: string): Promise<PublicationRow | undefined> {
    if (!UUID.test(documentId)) return undefined;
    const r = await this.db.documentPublication.findFirst({ where: { id: documentId, tenantId } });
    return r ? rowOf(r) : undefined;
  }

  async save(c: PublicationChange): Promise<PublicationRow> {
    const { tenantId, documentId, ...data } = c;
    const r = await this.db.documentPublication.upsert({ where: { id: documentId }, create: { id: documentId, tenantId, documentId, ...data }, update: { ...data, updatedAt: new Date() } });
    return rowOf(r);
  }
}
