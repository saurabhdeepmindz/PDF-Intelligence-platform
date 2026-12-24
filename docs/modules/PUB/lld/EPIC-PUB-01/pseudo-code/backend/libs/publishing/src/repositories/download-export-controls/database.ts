/**
 * @file    database.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The only code that touches PostgreSQL for the controls. In plain words: this reads and saves the controls of a document and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/repositories/download-export-controls/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-006
 * @ac       AC-PUB-23, AC-PUB-24, AC-PUB-25, AC-PUB-26, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-16, API-REV-17
 * @subtask  ST-PUB01-006-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { ControlsChange, ControlsRepository, ControlsRow } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Data = { tenantId: string; documentId: string; allowDownload: boolean; allowPrint: boolean; allowCopy: boolean; controlsBy: string | null; controlsAt: Date | null };
const rowOf = (r: Data): ControlsRow => ({ tenantId: r.tenantId, documentId: r.documentId, download: r.allowDownload, print: r.allowPrint, copy: r.allowCopy, setBy: r.controlsBy, setAt: r.controlsAt });

export class PrismaControlsRepository implements ControlsRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, documentId: string): Promise<ControlsRow | undefined> {
    if (!UUID.test(documentId)) return undefined;
    const r = await this.db.documentPublication.findFirst({ where: { id: documentId, tenantId } });
    return r ? rowOf(r) : undefined;
  }

  async save(c: ControlsChange): Promise<ControlsRow> {
    const data = { allowDownload: c.download, allowPrint: c.print, allowCopy: c.copy, controlsBy: c.setBy, controlsAt: c.setAt };
    const r = await this.db.documentPublication.upsert({ where: { id: c.documentId }, create: { id: c.documentId, tenantId: c.tenantId, documentId: c.documentId, ...data }, update: { ...data, updatedAt: new Date() } });
    return rowOf(r);
  }
}
