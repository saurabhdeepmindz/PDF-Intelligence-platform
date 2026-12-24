/**
 * @file    database.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The only code that touches PostgreSQL for audiences. In plain words: this reads and saves the audience of a document and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/repositories/audience-access-rules/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-002
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-11, API-REV-12
 * @subtask  ST-PUB01-002-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { AudienceChange, AudienceRepository, AudienceRow } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Data = { tenantId: string; documentId: string; status: string; audienceMode: string; audienceRoles: string[]; audienceGroups: string[]; audienceBy: string | null; audienceAt: Date | null };
const rowOf = (r: Data): AudienceRow => ({ tenantId: r.tenantId, documentId: r.documentId, mode: r.audienceMode === 'selected' ? 'selected' : 'all', roles: r.audienceRoles, groups: r.audienceGroups, setBy: r.audienceBy, setAt: r.audienceAt, published: r.status === 'published' });

export class PrismaAudienceRepository implements AudienceRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, documentId: string): Promise<AudienceRow | undefined> {
    if (!UUID.test(documentId)) return undefined;
    const r = await this.db.documentPublication.findFirst({ where: { id: documentId, tenantId } });
    return r ? rowOf(r) : undefined;
  }

  async save(c: AudienceChange): Promise<AudienceRow> {
    const data = { audienceMode: c.mode, audienceRoles: c.roles, audienceGroups: c.groups, audienceBy: c.setBy, audienceAt: c.setAt };
    const r = await this.db.documentPublication.upsert({ where: { id: c.documentId }, create: { id: c.documentId, tenantId: c.tenantId, documentId: c.documentId, ...data }, update: { ...data, updatedAt: new Date() } });
    return rowOf(r);
  }
}
