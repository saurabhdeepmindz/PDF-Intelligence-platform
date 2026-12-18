/**
 * @file    database.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The batch store on PostgreSQL. In plain words: the only code that reads and writes batches; every call names the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/repositories/bulk-batch-upload/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { DocumentStatus } from '../../document-rules';
import type { BatchCounts, BatchFile, BatchPage, BatchRow, BulkBatchUploadRepository, NewBatch, RefusedFile } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Data = { id: string; tenantId: string; title: string | null; fileCount: number; totalBytes: number; refused: unknown; createdBy: string; createdAt: Date };
const batchRow = (r: Data): BatchRow => ({ id: r.id, tenantId: r.tenantId, title: r.title ?? undefined, fileCount: r.fileCount, totalBytes: r.totalBytes, refused: (r.refused as RefusedFile[]) ?? [], createdBy: r.createdBy, createdAt: r.createdAt });

export class PrismaBulkBatchUploadRepository implements BulkBatchUploadRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(b: NewBatch): Promise<BatchRow> {
    return batchRow(await this.db.batch.create({ data: b }));
  }

  async setRefused(tenantId: string, id: string, refused: RefusedFile[]): Promise<void> {
    await this.db.batch.updateMany({ where: { id, tenantId }, data: { refused: refused as unknown as Prisma.InputJsonValue } });
  }

  async find(tenantId: string, id: string): Promise<BatchRow | undefined> {
    const r = await this.db.batch.findFirst({ where: { id, tenantId } });
    return r ? batchRow(r) : undefined;
  }

  async list(tenantId: string, o: { limit: number; cursor?: string }): Promise<BatchPage> {
    let after: string | undefined;
    if (o.cursor) { after = Buffer.from(o.cursor, 'base64url').toString('utf8'); if (!UUID.test(after)) throw new Error('CURSOR_INVALID'); }
    const rows = await this.db.batch.findMany({ where: { tenantId }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: o.limit + 1, ...(after ? { cursor: { id: after }, skip: 1 } : {}) });
    const items = rows.slice(0, o.limit).map(batchRow);
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async files(tenantId: string, batchId: string): Promise<BatchFile[]> {
    const rows = await this.db.document.findMany({ where: { tenantId, batchId, deletedAt: null }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], select: { id: true, originalName: true, status: true, statusReason: true, jobId: true } });
    return rows.map((r) => ({ id: r.id, originalName: r.originalName, status: r.status as DocumentStatus, statusReason: r.statusReason ?? undefined, jobId: r.jobId ?? undefined }));
  }

  async counts(tenantId: string, batchIds: string[]): Promise<Record<string, BatchCounts>> {
    const out: Record<string, BatchCounts> = Object.fromEntries(batchIds.map((id) => [id, { complete: 0, running: 0, failed: 0 }]));
    if (batchIds.length === 0) return out;
    const rows = await this.db.document.groupBy({ by: ['batchId', 'status'], where: { tenantId, batchId: { in: batchIds }, deletedAt: null }, _count: { _all: true } });
    for (const r of rows) {
      const c = r.batchId ? out[r.batchId] : undefined;
      if (!c) continue;
      const key = r.status === 'Completed' ? 'complete' : r.status === 'Failed' || r.status === 'Quarantined' ? 'failed' : 'running';
      c[key] += r._count._all;
    }
    return out;
  }
}
