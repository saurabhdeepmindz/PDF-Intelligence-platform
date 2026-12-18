/**
 * @file    in-memory-batches.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * A batch store in memory for the unit tests.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-03
 */


import type { BatchCounts, BatchFile, BatchPage, BatchRow, BulkBatchUploadRepository, NewBatch, RefusedFile } from '../repositories/bulk-batch-upload';
import type { InMemoryDocuments } from './in-memory-documents';

export class InMemoryBatches implements BulkBatchUploadRepository {
  rows: BatchRow[] = [];
  private tick = 0;
  constructor(private readonly docs: InMemoryDocuments) {}

  async save(b: NewBatch): Promise<BatchRow> {
    this.tick += 1;
    const row: BatchRow = { ...b, refused: [], createdAt: new Date(Date.UTC(2026, 11, 18, 0, 0, this.tick)) };
    this.rows.push(row);
    return { ...row };
  }
  async setRefused(tenantId: string, id: string, refused: RefusedFile[]): Promise<void> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId);
    if (r) r.refused = refused;
  }
  async find(tenantId: string, id: string): Promise<BatchRow | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId);
    return r ? { ...r } : undefined;
  }
  async list(tenantId: string, o: { limit: number; cursor?: string }): Promise<BatchPage> {
    const all = this.rows.filter((x) => x.tenantId === tenantId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const start = o.cursor ? all.findIndex((x) => x.id === Buffer.from(o.cursor as string, 'base64url').toString('utf8')) + 1 : 0;
    const items = all.slice(start, start + o.limit);
    return { items, nextCursor: start + o.limit < all.length ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async files(tenantId: string, batchId: string): Promise<BatchFile[]> {
    return this.docs.rows.filter((d) => d.tenantId === tenantId && d.batchId === batchId && !this.docs.removed.has(d.id)).map((d) => ({ id: d.id, originalName: d.originalName, status: d.status, statusReason: d.statusReason, jobId: d.jobId }));
  }
  async counts(tenantId: string, batchIds: string[]): Promise<Record<string, BatchCounts>> {
    const out: Record<string, BatchCounts> = {};
    for (const id of batchIds) {
      const f = await this.files(tenantId, id);
      out[id] = { complete: f.filter((x) => x.status === 'Completed').length, failed: f.filter((x) => x.status === 'Failed' || x.status === 'Quarantined').length, running: f.filter((x) => x.status !== 'Completed' && x.status !== 'Failed' && x.status !== 'Quarantined').length };
    }
    return out;
  }
}
