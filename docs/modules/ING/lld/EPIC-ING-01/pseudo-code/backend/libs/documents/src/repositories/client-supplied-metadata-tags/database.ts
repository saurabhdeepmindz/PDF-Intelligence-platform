/**
 * @file    database.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The metadata rows in PostgreSQL. In plain words: the only code that writes a change of title, tags and metadata; every query names the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/client-supplied-metadata-tags/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-006
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-006-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { DocumentPatch } from '../../metadata-rules';
import { documentRow } from '../single-file-upload';
import type { DocumentRow } from '../single-file-upload';
import type { ClientSuppliedMetadataTagsRepository } from './contract';

export class PrismaClientSuppliedMetadataTagsRepository implements ClientSuppliedMetadataTagsRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, id: string): Promise<DocumentRow | undefined> {
    const r = await this.db.document.findFirst({ where: { id, tenantId, deletedAt: null } });
    return r ? documentRow(r) : undefined;
  }

  async update(tenantId: string, id: string, patch: DocumentPatch): Promise<DocumentRow | undefined> {
    const { metadata, ...rest } = patch;
    const done = await this.db.document.updateMany({
      where: { id, tenantId, deletedAt: null },
      data: { ...rest, ...(metadata ? { metadata: metadata as Prisma.InputJsonValue } : {}), updatedAt: new Date() },
    });
    return done.count === 0 ? undefined : this.find(tenantId, id);
  }
}
