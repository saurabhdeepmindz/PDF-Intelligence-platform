/**
 * @file    database.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The document rows in PostgreSQL. In plain words: the only code that reads and writes the documents table; every query names the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/single-file-upload/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-001-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { DocumentStatus, MetadataValue } from '../../document-rules';
import type { DocumentRow, NewDocument, SingleFileUploadRepository } from './contract';

type Data = { id: string; tenantId: string; title: string; description: string | null; tags: string[]; metadata: unknown; profile: string; externalRef: string | null; owner: string | null; status: string; statusReason: string | null; lifecycleState?: string; legalHoldAt?: Date | null; version: number; originalName: string; contentType: string; sizeBytes: number; contentHash: string; storageKey: string; repairedStorageKey: string | null; repairNote: string | null; classification: string | null; classificationSource: string | null; pageClasses: unknown; conformance: unknown; pageCount: number | null; jobId: string | null; originalId: string | null; sourceLocation: string | null; batchId: string | null; createdBy: string; createdAt: Date; updatedAt: Date };
export const documentRow = (r: Data): DocumentRow => ({
  id: r.id, tenantId: r.tenantId, title: r.title, description: r.description ?? undefined, tags: r.tags, metadata: r.metadata as Record<string, MetadataValue>,
  profile: r.profile, externalRef: r.externalRef ?? undefined, owner: r.owner ?? undefined, status: r.status as DocumentStatus, statusReason: r.statusReason ?? undefined, lifecycleState: r.lifecycleState ?? 'Draft', legalHoldAt: r.legalHoldAt ?? undefined, version: r.version, originalName: r.originalName,
  contentType: r.contentType, sizeBytes: r.sizeBytes, contentHash: r.contentHash, storageKey: r.storageKey, repairedStorageKey: r.repairedStorageKey ?? undefined, repairNote: r.repairNote ?? undefined, classification: r.classification ?? undefined, classificationSource: (r.classificationSource ?? undefined) as DocumentRow['classificationSource'], pageClasses: (r.pageClasses ?? undefined) as string[] | undefined, conformance: (r.conformance ?? undefined) as DocumentRow['conformance'], pageCount: r.pageCount ?? undefined, jobId: r.jobId ?? undefined, originalId: r.originalId ?? undefined, sourceLocation: r.sourceLocation ?? undefined, batchId: r.batchId ?? undefined,
  createdBy: r.createdBy, createdAt: r.createdAt, updatedAt: r.updatedAt,
});

export class PrismaSingleFileUploadRepository implements SingleFileUploadRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(d: NewDocument): Promise<DocumentRow> {
    // The row and its first status entry are written together: both or none.
    return this.db.$transaction(async (tx) => {
      const row = await tx.document.create({ data: { ...d, metadata: d.metadata as Prisma.InputJsonValue, pageClasses: d.pageClasses as Prisma.InputJsonValue | undefined, conformance: d.conformance as unknown as Prisma.InputJsonValue | undefined } });
      await tx.documentStatusEvent.create({ data: { documentId: row.id, tenantId: row.tenantId, status: row.status, ...(row.statusReason ?? row.repairNote ? { reason: row.statusReason ?? row.repairNote } : {}) } });
      return documentRow(row);
    });
  }

  async find(tenantId: string, id: string): Promise<DocumentRow | undefined> {
    const r = await this.db.document.findFirst({ where: { id, tenantId, deletedAt: null } });
    return r ? documentRow(r) : undefined;
  }

  async exists(tenantId: string, id: string): Promise<boolean> {
    return (await this.db.document.count({ where: { id, tenantId, deletedAt: null } })) > 0;
  }

  async findByHash(tenantId: string, contentHash: string): Promise<DocumentRow | undefined> {
    const r = await this.db.document.findFirst({ where: { tenantId, contentHash, deletedAt: null }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] });
    return r ? documentRow(r) : undefined;
  }

  async latestVersion(tenantId: string, originalId: string): Promise<number> {
    const r = await this.db.document.aggregate({ where: { tenantId, deletedAt: null, OR: [{ id: originalId }, { originalId }] }, _max: { version: true } });
    return r._max.version ?? 1;
  }

  async markQueued(tenantId: string, id: string, jobId: string): Promise<DocumentRow | undefined> {
    const done = await this.db.$transaction(async (tx) => {
      const changed = await tx.document.updateMany({ where: { id, tenantId, deletedAt: null, status: 'Uploaded' }, data: { status: 'Queued', jobId, updatedAt: new Date() } });
      if (changed.count > 0) await tx.documentStatusEvent.create({ data: { documentId: id, tenantId, status: 'Queued' } });
      return changed.count;
    });
    return done === 0 ? undefined : this.find(tenantId, id);
  }

  async remove(tenantId: string, id: string): Promise<void> {
    await this.db.document.updateMany({ where: { id, tenantId, deletedAt: null }, data: { deletedAt: new Date() } });
  }
}
