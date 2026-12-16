/**
 * @file    in-memory-uploads.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * An upload store held in memory for the unit tests. In plain words: same rules as the database store, no database needed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-003
 * @ac       AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-003-BE-03
 */


import { randomUUID } from 'node:crypto';
import type { LargeFileResumableUploadRepository, NewUpload, PartRow, UploadRow } from '../repositories/large-file-resumable-upload';

export class InMemoryUploads implements LargeFileResumableUploadRepository {
  rows: UploadRow[] = [];
  partRows = new Map<string, PartRow[]>();
  clock = new Date('2026-12-17T00:00:00Z');

  async create(u: NewUpload): Promise<UploadRow> {
    const row: UploadRow = { ...u, id: randomUUID(), status: 'open', createdAt: this.clock };
    this.rows.push(row);
    return { ...row };
  }
  async find(tenantId: string, id: string): Promise<UploadRow | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId);
    return r ? { ...r } : undefined;
  }
  async countOpen(tenantId: string, now: Date): Promise<number> {
    return this.rows.filter((x) => x.tenantId === tenantId && x.status === 'open' && x.expiresAt > now).length;
  }
  async parts(uploadId: string): Promise<PartRow[]> {
    return [...(this.partRows.get(uploadId) ?? [])].sort((a, b) => a.partNumber - b.partNumber);
  }
  async savePart(tenantId: string, uploadId: string, part: PartRow): Promise<{ replacedKey?: string } | undefined> {
    if (!this.rows.some((x) => x.id === uploadId && x.tenantId === tenantId && x.status === 'open')) return undefined;
    const list = this.partRows.get(uploadId) ?? [];
    const before = list.find((p) => p.partNumber === part.partNumber);
    this.partRows.set(uploadId, [...list.filter((p) => p.partNumber !== part.partNumber), part]);
    return { replacedKey: before && before.storageKey !== part.storageKey ? before.storageKey : undefined };
  }
  async close(tenantId: string, id: string, status: 'completed' | 'cancelled' | 'expired', documentId?: string): Promise<string[] | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId && x.status === 'open');
    if (!r) return undefined;
    r.status = status;
    r.documentId = documentId;
    const keys = (this.partRows.get(id) ?? []).map((p) => p.storageKey);
    this.partRows.delete(id);
    return keys;
  }
  async stale(now: Date, max: number): Promise<{ id: string; tenantId: string }[]> {
    return this.rows.filter((x) => x.status === 'open' && x.expiresAt <= now).slice(0, max).map((x) => ({ id: x.id, tenantId: x.tenantId }));
  }
}
