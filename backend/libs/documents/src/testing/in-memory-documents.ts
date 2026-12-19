/**
 * @file    in-memory-documents.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * A document store held in memory for the unit tests. In plain words: same rules as the database store, no database needed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-001-BE-03
 */


import { createHash } from 'node:crypto';
import type { DocumentStoragePort, JobStartPort } from '../document-ports';
import type { DocumentStatus } from '../document-rules';
import type { DocumentPatch } from '../metadata-rules';
import type { ClientSuppliedMetadataTagsRepository } from '../repositories/client-supplied-metadata-tags';
import type { ProcessingStatusTrackingRepository, StatusEvent } from '../repositories/processing-status-tracking';
import type { DocumentRow, NewDocument, SingleFileUploadRepository } from '../repositories/single-file-upload';
import type { JobProgress } from '../status-rules';

export class InMemoryDocuments implements SingleFileUploadRepository, ProcessingStatusTrackingRepository, ClientSuppliedMetadataTagsRepository {
  rows: DocumentRow[] = [];
  removed = new Set<string>();
  jobs = new Map<string, JobProgress>();
  events: { id: string; tenantId: string; event: StatusEvent }[] = [];
  clock = new Date('2026-12-17T00:00:00Z');

  async save(d: NewDocument): Promise<DocumentRow> {
    const now = new Date('2026-12-17T00:00:00Z');
    const row: DocumentRow = { ...d, status: d.status ?? 'Uploaded', version: d.version ?? 1, createdAt: now, updatedAt: now };
    this.rows.push(row);
    this.events.push({ id: row.id, tenantId: row.tenantId, event: { status: row.status, ...(row.statusReason ?? row.repairNote ? { reason: row.statusReason ?? row.repairNote } : {}), at: now } });
    return { ...row };
  }
  async find(tenantId: string, id: string): Promise<DocumentRow | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId && !this.removed.has(x.id));
    return r ? { ...r } : undefined;
  }
  async findByHash(tenantId: string, contentHash: string): Promise<DocumentRow | undefined> {
    const r = this.rows.find((x) => x.tenantId === tenantId && x.contentHash === contentHash && !this.removed.has(x.id));
    return r ? { ...r } : undefined;
  }
  async latestVersion(tenantId: string, originalId: string): Promise<number> {
    return Math.max(1, ...this.rows.filter((x) => x.tenantId === tenantId && !this.removed.has(x.id) && (x.id === originalId || x.originalId === originalId)).map((x) => x.version));
  }
  async exists(tenantId: string, id: string): Promise<boolean> { return (await this.find(tenantId, id)) !== undefined; }
  async markQueued(tenantId: string, id: string, jobId: string): Promise<DocumentRow | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId && x.status === 'Uploaded' && !this.removed.has(x.id));
    if (!r) return undefined;
    r.status = 'Queued';
    r.jobId = jobId;
    this.events.push({ id, tenantId, event: { status: 'Queued', at: this.clock } });
    return { ...r };
  }
  async jobProgress(tenantId: string, jobId: string): Promise<JobProgress | undefined> {
    return this.rows.some((x) => x.jobId === jobId && x.tenantId === tenantId) ? this.jobs.get(jobId) : undefined;
  }
  async recordStatus(tenantId: string, id: string, status: DocumentStatus, reason?: string): Promise<boolean> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId && !this.removed.has(x.id));
    if (!r || r.status === status) return false;
    r.status = status;
    r.statusReason = reason;
    this.events.push({ id, tenantId, event: { status, reason, at: this.clock } });
    return true;
  }
  async history(tenantId: string, id: string): Promise<StatusEvent[]> {
    return this.events.filter((e) => e.id === id && e.tenantId === tenantId).map((e) => e.event);
  }
  async update(tenantId: string, id: string, patch: DocumentPatch): Promise<DocumentRow | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId && !this.removed.has(x.id));
    if (!r) return undefined;
    const set = (k: 'description' | 'externalRef' | 'owner', v: string | null | undefined): void => { if (v === undefined) return; if (v === null) delete r[k]; else r[k] = v; };
    if (patch.title !== undefined) r.title = patch.title;
    set('description', patch.description); set('externalRef', patch.externalRef); set('owner', patch.owner);
    if (patch.tags) r.tags = patch.tags;
    if (patch.metadata) r.metadata = patch.metadata;
    if (patch.classification) { r.classification = patch.classification; r.classificationSource = 'override'; }
    return { ...r };
  }
  async remove(tenantId: string, id: string): Promise<void> {
    if (this.rows.some((x) => x.id === id && x.tenantId === tenantId)) this.removed.add(id);
  }
}

export class InMemoryStorage implements DocumentStoragePort {
  files = new Map<string, Buffer>();
  async put(tenantId: string, documentId: string, bytes: Buffer): Promise<string> {
    const key = `${tenantId}/${documentId}`;
    this.files.set(key, bytes);
    return key;
  }
  async remove(key: string): Promise<void> { this.files.delete(key); }
  async read(tenantId: string, key: string): Promise<Buffer> {
    const b = key.startsWith(`${tenantId}/`) ? this.files.get(key) : undefined;
    if (!b) throw new Error('STORAGE_KEY_INVALID');
    return b;
  }
  async removeMany(keys: string[]): Promise<void> { for (const k of keys) this.files.delete(k); }
  async putPart(tenantId: string, uploadId: string, partNumber: number, bytes: Buffer): Promise<string> {
    const key = `${tenantId}/uploads/${uploadId}/${partNumber}.part`;
    this.files.set(key, bytes);
    return key;
  }
  async join(tenantId: string, documentId: string, partKeys: string[]): Promise<{ key: string; sizeBytes: number; sha256: string }> {
    const all = Buffer.concat(partKeys.map((k) => this.files.get(k) ?? Buffer.alloc(0)));
    const key = `${tenantId}/${documentId}`;
    this.files.set(key, all);
    return { key, sizeBytes: all.length, sha256: createHash('sha256').update(all).digest('hex') };
  }
}

export class FakeJobStart implements JobStartPort {
  started: { documentId: string; profile: string }[] = [];
  fail = false;
  async start(_caller: unknown, documentId: string, profile: string): Promise<{ jobId: string }> {
    if (this.fail) throw new Error('QUEUE_DOWN');
    this.started.push({ documentId, profile });
    return { jobId: `00000000-0000-4000-8000-${String(this.started.length).padStart(12, '0')}` };
  }
}
