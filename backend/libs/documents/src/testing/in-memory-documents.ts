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


import type { DocumentStoragePort, JobStartPort } from '../document-ports';
import type { DocumentRow, NewDocument, SingleFileUploadRepository } from '../repositories/single-file-upload';

export class InMemoryDocuments implements SingleFileUploadRepository {
  rows: DocumentRow[] = [];
  removed = new Set<string>();

  async save(d: NewDocument): Promise<DocumentRow> {
    const now = new Date('2026-12-17T00:00:00Z');
    const row: DocumentRow = { ...d, status: 'Uploaded', version: 1, createdAt: now, updatedAt: now };
    this.rows.push(row);
    return { ...row };
  }
  async find(tenantId: string, id: string): Promise<DocumentRow | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId && !this.removed.has(x.id));
    return r ? { ...r } : undefined;
  }
  async exists(tenantId: string, id: string): Promise<boolean> { return (await this.find(tenantId, id)) !== undefined; }
  async markQueued(tenantId: string, id: string, jobId: string): Promise<DocumentRow | undefined> {
    const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId && x.status === 'Uploaded' && !this.removed.has(x.id));
    if (!r) return undefined;
    r.status = 'Queued';
    r.jobId = jobId;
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
