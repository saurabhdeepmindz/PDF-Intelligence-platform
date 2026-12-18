/**
 * @file    large-file-resumable-upload.service.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the resumable upload. In plain words: parts are checked one by one, can be sent again, the joined file must match, a repeat has one effect, and an upload left open is cancelled.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-003
 * @ac       AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-02, API-DOC-03, API-DOC-04
 * @subtask  ST-ING01-003-BE-02
 */


import { DuplicateDetectionService } from './duplicate-detection.service';
import { createHash, randomUUID } from 'node:crypto';
import { RequestValidator } from '@pdf/security';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { InMemoryUploads } from '../testing/in-memory-uploads';
import { MAX_OPEN_UPLOADS, MIN_PART_BYTES } from '../resumable-rules';
import { LargeFileResumableUploadService } from './large-file-resumable-upload.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'ta-2', tenantId: T2, role: 'A4' };
const PART = MIN_PART_BYTES;
const BODY = Buffer.concat([Buffer.from('%PDF-1.7\n'), Buffer.alloc(PART * 2 + 100, 0x41)]);
const SHA = createHash('sha256').update(BODY).digest('hex');
const START = { file_name: 'C:\\x\\big.pdf', size_bytes: BODY.length, part_size_bytes: PART, sha256: SHA, title: 'Big file' };
const slice = (n: number) => BODY.subarray((n - 1) * PART, Math.min(n * PART, BODY.length));
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));

function build(limit = 1_000_000_000, policy: 'allow' | 'refuse' | 'new_version' | 'link' = 'allow') {
  const docs = new InMemoryDocuments();
  const uploads = new InMemoryUploads();
  const storage = new InMemoryStorage();
  const jobs = new FakeJobStart();
  const written: Record<string, unknown>[] = [];
  const seen = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(_t: string, k: string, run: () => Promise<T>): Promise<T> => { if (!seen.has(k)) seen.set(k, await run()); return seen.get(k) as T; } };
  let now = new Date('2026-12-17T10:00:00Z');
  const service = new LargeFileResumableUploadService(uploads, docs, storage, jobs, { of: async () => ({ defaultProfile: 'extract_and_structure', maxUploadBytes: limit, enabledModules: ['documents', 'workflows'], duplicatePolicy: policy, reuseDuplicateResults: false, allowedHosts: [], maxBatchFiles: 20, maxBatchBytes: 50_000_000 }) }, { statusOf: async () => 'active' }, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never, new DuplicateDetectionService(docs), () => now);
  return { docs, uploads, storage, jobs, written, service, advance: (ms: number) => { now = new Date(now.getTime() + ms); } };
}
async function started(s: ReturnType<typeof build>, over: object = {}) {
  return s.service.startResumableUpload(TA, { ...START, ...over });
}

describe('startResumableUpload (API-DOC-02)', () => {
  it('opens an upload with its parts and the time it stays open', async () => {
    const s = build();
    const u = await started(s);
    expect(u).toMatchObject({ fileName: 'big.pdf', sizeBytes: BODY.length, partSizeBytes: PART, totalParts: 3, partsReceived: [], nextPart: 1 });
    expect(u.expiresAt.toISOString()).toBe('2026-12-18T10:00:00.000Z');
    expect(s.written.at(-1)).toMatchObject({ action: 'document.upload_started', result: 'success' });
  });
  it('refuses a file over the tenant limit and wrong fields, naming them', async () => {
    const s = build(1000);
    expect(await fieldsOf(started(s))).toEqual(['size_bytes']);
    const t = build();
    expect(await fieldsOf(started(t, { size_bytes: 0, title: '', colour: 'red' }))).toEqual(expect.arrayContaining(['size_bytes', 'title', 'colour']));
    expect(await fieldsOf(started(t, { part_size_bytes: 10 }))).toEqual(['part_size_bytes']);
    expect(await fieldsOf(started(t, { sha256: 'xyz' }))).toEqual(['sha256']);
  });
  it('refuses more open uploads than allowed', async () => {
    const s = build();
    for (let i = 0; i < MAX_OPEN_UPLOADS; i++) await started(s);
    expect(await code(started(s))).toBe('UPLOAD_LIMIT');
  });
  it('refuses the platform administrator', async () => {
    expect(await code(build().service.startResumableUpload({ userId: 'a', tenantId: 'platform', role: 'A3' }, START))).toBe('FORBIDDEN');
  });
  it('has one effect for a repeat with the same key', async () => {
    const s = build();
    const a = await s.service.startResumableUpload(TA, START, 'k');
    const b = await s.service.startResumableUpload(TA, START, 'k');
    expect(b.uploadId).toBe(a.uploadId);
    expect(s.uploads.rows).toHaveLength(1);
  });
});

describe('uploadPart (API-DOC-03)', () => {
  it('keeps parts in any order and says which are received and which is next', async () => {
    const s = build();
    const u = await started(s);
    expect(await s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 3 }, slice(3))).toMatchObject({ partsReceived: [3], nextPart: 1 });
    const v = await s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 1 }, slice(1));
    expect(v).toMatchObject({ partsReceived: [1, 3], nextPart: 2, partNumber: 1 });
    expect(v.partSha256).toMatch(/^[0-9a-f]{64}$/);
  });
  it('accepts a part sent again and keeps one copy', async () => {
    const s = build();
    const u = await started(s);
    await s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 1 }, slice(1));
    await s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 1 }, slice(1));
    expect((await s.uploads.parts(u.uploadId))).toHaveLength(1);
  });
  it('refuses a part of the wrong size, a number out of range, a first part that is not a PDF', async () => {
    const s = build();
    const u = await started(s);
    expect(await fieldsOf(s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 2 }, Buffer.alloc(10)))).toEqual(['part']);
    expect(await fieldsOf(s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 2 }, undefined))).toEqual(['part']);
    expect(await fieldsOf(s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 4 }, slice(1)))).toEqual(['part_number']);
    expect(await fieldsOf(s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 1 }, Buffer.alloc(PART, 0x20)))).toEqual(['file']);
    expect(await fieldsOf(s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 0 }, slice(1)))).toEqual(['part_number']);
    expect(s.storage.files.size).toBe(0);
  });
  it('shows another tenant nothing', async () => {
    const s = build();
    const u = await started(s);
    expect(await code(s.service.uploadPart(OTHER, { upload_id: u.uploadId, part_number: 1 }, slice(1)))).toBe('NOT_FOUND');
    expect(await code(s.service.uploadPart(TA, { upload_id: randomUUID(), part_number: 1 }, slice(1)))).toBe('NOT_FOUND');
  });
  it('cancels an upload that ran out of time on the next call and removes its parts', async () => {
    const s = build();
    const u = await started(s);
    await s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 1 }, slice(1));
    s.advance(25 * 3_600_000);
    expect(await code(s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 2 }, slice(2)))).toBe('UPLOAD_EXPIRED');
    expect(s.storage.files.size).toBe(0);
    expect(s.uploads.rows[0].status).toBe('expired');
    expect(await code(s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 2 }, slice(2)))).toBe('UPLOAD_EXPIRED');
  });
});

describe('completeResumableUpload (API-DOC-04)', () => {
  async function sendAll(s: ReturnType<typeof build>, id: string, skip: number[] = []) {
    for (const n of [1, 2, 3]) if (!skip.includes(n)) await s.service.uploadPart(TA, { upload_id: id, part_number: n }, slice(n));
  }
  it('joins the parts into one document, queues a job, removes the parts and closes the upload', async () => {
    const s = build();
    const u = await started(s);
    await sendAll(s, u.uploadId);
    const r = await s.service.completeResumableUpload(TA, { upload_id: u.uploadId });
    expect(r.document).toMatchObject({ tenantId: T1, title: 'Big file', status: 'Queued', sizeBytes: BODY.length, contentHash: SHA, originalName: 'big.pdf' });
    expect(s.storage.files.get(r.document.storageKey)).toEqual(BODY);
    expect([...s.storage.files.keys()].some((k) => k.includes('/uploads/'))).toBe(false);
    expect(s.uploads.rows[0]).toMatchObject({ status: 'completed', documentId: r.document.id });
    expect(s.written.at(-1)).toMatchObject({ action: 'document.uploaded', result: 'success' });
  });
  it('names the missing parts and makes no document', async () => {
    const s = build();
    const u = await started(s);
    await sendAll(s, u.uploadId, [2]);
    expect(await fieldsOf(s.service.completeResumableUpload(TA, { upload_id: u.uploadId }))).toEqual(['parts']);
    expect(s.docs.rows).toHaveLength(0);
    expect(s.uploads.rows[0].status).toBe('open');
  });
  it('refuses a joined file that does not match the checksum, keeps the upload open and leaves no file', async () => {
    const s = build();
    const u = await started(s, { sha256: 'f'.repeat(64) });
    await sendAll(s, u.uploadId);
    expect(await fieldsOf(s.service.completeResumableUpload(TA, { upload_id: u.uploadId }))).toEqual(['file']);
    expect(s.docs.rows).toHaveLength(0);
    expect(s.uploads.rows[0].status).toBe('open');
    expect([...s.storage.files.keys()].every((k) => k.includes('/uploads/'))).toBe(true);
  });
  it('gives the same answer when it is called again, with or without a key', async () => {
    const s = build();
    const u = await started(s);
    await sendAll(s, u.uploadId);
    const a = await s.service.completeResumableUpload(TA, { upload_id: u.uploadId });
    const b = await s.service.completeResumableUpload(TA, { upload_id: u.uploadId });
    expect(b.document.id).toBe(a.document.id);
    expect(s.docs.rows).toHaveLength(1);
    expect(s.jobs.started).toHaveLength(1);
  });
  it('shows another tenant nothing and refuses a bad identifier', async () => {
    const s = build();
    const u = await started(s);
    await sendAll(s, u.uploadId);
    expect(await code(s.service.completeResumableUpload(OTHER, { upload_id: u.uploadId }))).toBe('NOT_FOUND');
    expect(await code(s.service.completeResumableUpload(TA, { upload_id: 'nope' }))).toBe('VALIDATION_FAILED');
  });
  it('records the failure and keeps the upload open when the queue is down', async () => {
    const s = build();
    const u = await started(s);
    await sendAll(s, u.uploadId);
    s.jobs.fail = true;
    expect(await code(s.service.completeResumableUpload(TA, { upload_id: u.uploadId }))).toBe('QUEUE_DOWN');
    expect(s.uploads.rows[0].status).toBe('open');
    expect(s.written.at(-1)).toMatchObject({ action: 'document.queue_failed' });
  });
});

describe('expireStale', () => {
  it('cancels the uploads left open past their time and removes their parts', async () => {
    const s = build();
    const u = await started(s);
    await s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: 1 }, slice(1));
    await started(s);
    s.advance(23 * 3_600_000);
    await started(s);
    s.advance(2 * 3_600_000);
    expect(await s.service.expireStale()).toBe(2);
    expect(s.uploads.rows.map((r) => r.status)).toEqual(['expired', 'expired', 'open']);
    expect(s.storage.files.size).toBe(0);
    expect(await s.service.expireStale()).toBe(0);
  });
});

describe('duplicates at the end of a resumable upload (US-ING01-008)', () => {
  async function finish(s: ReturnType<typeof build>) {
    const u = await started(s);
    for (const n of [1, 2, 3]) await s.service.uploadPart(TA, { upload_id: u.uploadId, part_number: n }, slice(n));
    return s.service.completeResumableUpload(TA, { upload_id: u.uploadId });
  }
  it('refuse stops the second upload and removes the joined file', async () => {
    const s = build(1_000_000_000, 'refuse');
    const first = await finish(s);
    expect(await code(finish(s))).toBe('DUPLICATE_DOCUMENT');
    expect(s.docs.rows).toHaveLength(1);
    expect([...s.storage.files.keys()].filter((k) => !k.includes('/uploads/'))).toEqual([first.document.storageKey]);
  });
  it('link closes the upload and answers with the first document', async () => {
    const s = build(1_000_000_000, 'link');
    const first = await finish(s);
    const second = await finish(s);
    expect(second).toMatchObject({ linked: true, duplicateOf: first.document.id });
    expect(s.docs.rows).toHaveLength(1);
    expect(s.uploads.rows[1]).toMatchObject({ status: 'completed', documentId: first.document.id });
  });
  it('new_version numbers the second document as version 2', async () => {
    const s = build(1_000_000_000, 'new_version');
    const first = await finish(s);
    const second = await finish(s);
    expect(second.document).toMatchObject({ version: 2, originalId: first.document.id });
  });
});
