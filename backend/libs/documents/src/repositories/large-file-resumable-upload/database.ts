/**
 * @file    database.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The uploads in PostgreSQL. In plain words: the only code that reads and writes uploads and their parts; every query names the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/large-file-resumable-upload/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-003
 * @ac       AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-003-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { LargeFileResumableUploadRepository, NewUpload, PartRow, UploadRow, UploadStatus } from './contract';

type Data = { id: string; tenantId: string; fileName: string; sizeBytes: number; partSizeBytes: number; totalParts: number; sha256: string | null; fields: unknown; status: string; expiresAt: Date; documentId: string | null; createdBy: string; createdAt: Date };
const row = (r: Data): UploadRow => ({ id: r.id, tenantId: r.tenantId, fileName: r.fileName, sizeBytes: r.sizeBytes, partSizeBytes: r.partSizeBytes, totalParts: r.totalParts, sha256: r.sha256 ?? undefined, fields: r.fields as Record<string, unknown>, status: r.status as UploadStatus, expiresAt: r.expiresAt, documentId: r.documentId ?? undefined, createdBy: r.createdBy, createdAt: r.createdAt });

export class PrismaLargeFileResumableUploadRepository implements LargeFileResumableUploadRepository {
  constructor(private readonly db: PrismaClient) {}

  async create(u: NewUpload): Promise<UploadRow> {
    return row(await this.db.documentUpload.create({ data: { ...u, fields: u.fields as Prisma.InputJsonValue } }));
  }

  async find(tenantId: string, id: string): Promise<UploadRow | undefined> {
    const r = await this.db.documentUpload.findFirst({ where: { id, tenantId } });
    return r ? row(r) : undefined;
  }

  countOpen(tenantId: string, now: Date): Promise<number> {
    return this.db.documentUpload.count({ where: { tenantId, status: 'open', expiresAt: { gt: now } } });
  }

  async parts(uploadId: string): Promise<PartRow[]> {
    const rows = await this.db.documentUploadPart.findMany({ where: { uploadId }, orderBy: { partNumber: 'asc' } });
    return rows.map((p) => ({ partNumber: p.partNumber, sizeBytes: p.sizeBytes, sha256: p.sha256, storageKey: p.storageKey }));
  }

  async savePart(tenantId: string, uploadId: string, part: PartRow): Promise<{ replacedKey?: string } | undefined> {
    return this.db.$transaction(async (tx) => {
      if ((await tx.documentUpload.count({ where: { id: uploadId, tenantId, status: 'open' } })) === 0) return undefined;
      const before = await tx.documentUploadPart.findUnique({ where: { uploadId_partNumber: { uploadId, partNumber: part.partNumber } } });
      await tx.documentUploadPart.upsert({
        where: { uploadId_partNumber: { uploadId, partNumber: part.partNumber } },
        create: { uploadId, ...part }, update: { sizeBytes: part.sizeBytes, sha256: part.sha256, storageKey: part.storageKey, receivedAt: new Date() },
      });
      return { replacedKey: before && before.storageKey !== part.storageKey ? before.storageKey : undefined };
    });
  }

  async close(tenantId: string, id: string, status: 'completed' | 'cancelled' | 'expired', documentId?: string): Promise<string[] | undefined> {
    return this.db.$transaction(async (tx) => {
      const changed = await tx.documentUpload.updateMany({ where: { id, tenantId, status: 'open' }, data: { status, documentId: documentId ?? null } });
      if (changed.count === 0) return undefined;
      const keys = (await tx.documentUploadPart.findMany({ where: { uploadId: id } })).map((p) => p.storageKey);
      await tx.documentUploadPart.deleteMany({ where: { uploadId: id } });
      return keys;
    });
  }

  async stale(now: Date, max: number): Promise<{ id: string; tenantId: string }[]> {
    const rows = await this.db.documentUpload.findMany({ where: { status: 'open', expiresAt: { lte: now } }, orderBy: { expiresAt: 'asc' }, take: max, select: { id: true, tenantId: true } });
    return rows;
  }
}
