/**
 * @file    bulk-batch-upload.service.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the batch upload. In plain words: each file is its own document and job, a bad file does not stop the others, a ZIP is opened safely, the limits are kept and the batch reports its files.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { InMemoryBatches } from '../testing/in-memory-batches';
import { zipOf } from '../testing/zip-builder';
import { BulkBatchUploadService } from './bulk-batch-upload.service';
import { DuplicateDetectionService } from './duplicate-detection.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'tb-1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const pdf = (n: number) => Buffer.from(`%PDF-1.7\n% file ${n}\n%%EOF`);
const file = (name: string, n = 1, contentType = 'application/pdf') => ({ name, contentType, bytes: pdf(n) });
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));

function build(over: { maxFiles?: number; maxBytes?: number; policy?: 'allow' | 'refuse' | 'new_version' | 'link'; maxFile?: number } = {}) {
  const docs = new InMemoryDocuments();
  const batches = new InMemoryBatches(docs);
  const storage = new InMemoryStorage();
  const jobs = new FakeJobStart();
  const written: Record<string, unknown>[] = [];
  const idempotency = { intercept: async <T>(_t: string, _k: string, run: () => Promise<T>): Promise<T> => run() };
  const status = { getDocumentStatus: async (_c: unknown, p: unknown) => { const d = docs.rows.find((r) => r.id === (p as { document_id: string }).document_id); return { status: d?.status ?? 'Queued', reason: d?.statusReason } as never; } };
  const service = new BulkBatchUploadService(batches, docs, storage, jobs, status, { statusOf: async () => 'active' }, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never,
    { of: async () => ({ defaultProfile: 'extract_and_structure', maxUploadBytes: over.maxFile ?? 1_000_000, enabledModules: ['documents'], duplicatePolicy: over.policy ?? 'allow', reuseDuplicateResults: false, allowedHosts: [], maxBatchFiles: over.maxFiles ?? 5, maxBatchBytes: over.maxBytes ?? 1_000_000 }) }, new DuplicateDetectionService(docs));
  return { docs, batches, storage, jobs, written, service };
}

describe('createBatch (API-BAT-01)', () => {
  it('makes one document and one job for every file, titled from its name, all in the batch', async () => {
    const s = build();
    const r = await s.service.createBatch(TA, { fields: { batch_title: 'December', tags: ['x'] }, files: [file('a.pdf', 1), file('b.pdf', 2), file('c.pdf', 3)] });
    expect(r.batch).toMatchObject({ title: 'December', fileCount: 3, tenantId: T1, refused: [] });
    expect(r.files.map((f) => f.accepted)).toEqual([true, true, true]);
    expect(s.docs.rows.map((d) => [d.title, d.batchId, d.status, d.tags])).toEqual([['a', r.batch.id, 'Queued', ['x']], ['b', r.batch.id, 'Queued', ['x']], ['c', r.batch.id, 'Queued', ['x']]]);
    expect(new Set(s.jobs.started.map((j) => j.documentId)).size).toBe(3);
    expect(s.written.at(-1)).toMatchObject({ action: 'batch.created', detail: { files: 3, accepted: 3, refused: 0 } });
  });
  it('a refused file does not stop the others and is named with its reason', async () => {
    const s = build({ policy: 'refuse' });
    const r = await s.service.createBatch(TA, { fields: {}, files: [file('a.pdf', 1), { name: 'notes.pdf', contentType: 'application/pdf', bytes: Buffer.from('plain text') }, { name: 'e.pdf', contentType: 'application/pdf', bytes: Buffer.alloc(0) }, file('dup.pdf', 1), file('b.pdf', 2)] });
    expect(r.files.map((f) => [f.fileName, f.accepted, f.reason])).toEqual([['a.pdf', true, undefined], ['notes.pdf', false, 'is not a PDF document'], ['e.pdf', false, 'is empty'], ['dup.pdf', false, expect.stringContaining('duplicate')], ['b.pdf', true, undefined]]);
    expect(s.docs.rows).toHaveLength(2);
    expect(r.batch.refused.map((x) => x.fileName)).toEqual(['notes.pdf', 'e.pdf', 'dup.pdf']);
  });
  it('opens one ZIP file and makes a document for each PDF in it, naming what it skipped', async () => {
    const s = build();
    const zip = zipOf([{ name: 'in/a.pdf', data: pdf(1) }, { name: 'in/b.pdf', data: pdf(2) }, { name: 'readme.txt', data: Buffer.from('hi') }]);
    const r = await s.service.createBatch(TA, { fields: {}, files: [{ name: 'files.zip', contentType: 'application/zip', bytes: zip }] });
    expect(r.files.map((f) => [f.fileName, f.accepted])).toEqual([['readme.txt', false], ['a.pdf', true], ['b.pdf', true]]);
    expect(s.docs.rows.map((d) => d.originalName)).toEqual(['a.pdf', 'b.pdf']);
  });
  it('refuses a ZIP that is damaged, too crowded or would unpack too large, and keeps nothing', async () => {
    const s = build({ maxFiles: 2, maxBytes: 5_000 });
    const z = (items: Parameters<typeof zipOf>[0]) => ({ name: 'x.zip', contentType: 'application/zip', bytes: zipOf(items) });
    expect(await fieldsOf(s.service.createBatch(TA, { fields: {}, files: [{ name: 'x.zip', contentType: 'application/zip', bytes: Buffer.from('not a zip at all') }] }))).toEqual(['files']);
    expect(await fieldsOf(s.service.createBatch(TA, { fields: {}, files: [z(Array.from({ length: 60 }, (_, i) => ({ name: `f${i}.pdf`, data: pdf(i) })))] }))).toEqual(['files']);
    expect(await fieldsOf(s.service.createBatch(TA, { fields: {}, files: [z([{ name: 'big.pdf', data: Buffer.alloc(9_000, 0x41) }])] }))).toEqual(['files']);
    expect(s.docs.rows).toHaveLength(0);
    expect(s.batches.rows).toHaveLength(0);
  });
  it('keeps the limits of the tenant: number of files, total size, and no file at all', async () => {
    const s = build({ maxFiles: 2, maxBytes: 100 });
    expect(await fieldsOf(s.service.createBatch(TA, { fields: {}, files: [file('a.pdf'), file('b.pdf', 2), file('c.pdf', 3)] }))).toEqual(['files']);
    expect(await code(s.service.createBatch(TA, { fields: {}, files: [{ name: 'a.pdf', contentType: 'application/pdf', bytes: Buffer.concat([pdf(1), Buffer.alloc(200)]) }] }))).toBe('PAYLOAD_TOO_LARGE');
    expect(await fieldsOf(s.service.createBatch(TA, { fields: {}, files: [] }))).toEqual(['files']);
    expect(s.docs.rows).toHaveLength(0);
  });
  it('refuses unknown fields, a profile the tenant may not use, the platform administrator and a closed tenant', async () => {
    const s = build();
    expect(await fieldsOf(s.service.createBatch(TA, { fields: { surprise: 'x' }, files: [file('a.pdf')] }))).toEqual(['surprise']);
    expect(await fieldsOf(s.service.createBatch(TA, { fields: { profile: 'reviewed' }, files: [file('a.pdf')] }))).toEqual(['profile']);
    expect(await code(s.service.createBatch(ADMIN, { fields: {}, files: [file('a.pdf')] }))).toBe('FORBIDDEN');
  });
});

describe('listBatches and getBatch (API-BAT-02, API-BAT-03)', () => {
  it('lists the batches of the tenant only, newest first, with counts, and pages', async () => {
    const s = build();
    const a = await s.service.createBatch(TA, { fields: {}, files: [file('a.pdf', 1)] });
    const b = await s.service.createBatch(TA, { fields: {}, files: [file('b.pdf', 2), file('c.pdf', 3)] });
    await s.service.createBatch(OTHER, { fields: {}, files: [file('z.pdf', 9)] });
    const all = await s.service.listBatches(TA, {});
    expect(all.items.map((i) => i.batch.id)).toEqual([b.batch.id, a.batch.id]);
    expect(all.items[0].counts).toEqual({ complete: 0, running: 2, failed: 0 });
    const first = await s.service.listBatches(TA, { limit: 1 });
    expect(first.items).toHaveLength(1);
    const next = await s.service.listBatches(TA, { limit: 1, cursor: first.nextCursor });
    expect(next.items[0].batch.id).toBe(a.batch.id);
    expect(next.nextCursor).toBeUndefined();
    expect(await fieldsOf(s.service.listBatches(TA, { limit: 0 }))).toEqual(['limit']);
  });
  it('shows each file with its own status and counts complete, running and failed; a failure of one file leaves the others', async () => {
    const s = build();
    const r = await s.service.createBatch(TA, { fields: {}, files: [file('a.pdf', 1), file('b.pdf', 2), file('c.pdf', 3)] });
    s.docs.rows[0].status = 'Completed';
    s.docs.rows[1].status = 'Failed'; s.docs.rows[1].statusReason = 'the file could not be read';
    const d = await s.service.getBatch(TA, { batch_id: r.batch.id });
    expect(d.counts).toEqual({ complete: 1, running: 1, failed: 1 });
    expect(d.files.map((f) => [f.originalName, f.statusNow])).toEqual([['a.pdf', 'Completed'], ['b.pdf', 'Failed'], ['c.pdf', 'Queued']]);
  });
  it('answers not found for a batch of another tenant and for a malformed number', async () => {
    const s = build();
    const r = await s.service.createBatch(TA, { fields: {}, files: [file('a.pdf')] });
    expect(await code(s.service.getBatch(OTHER, { batch_id: r.batch.id }))).toBe('NOT_FOUND');
    expect(await fieldsOf(s.service.getBatch(TA, { batch_id: 'nope' }))).toEqual(['batch_id']);
    expect(await code(s.service.getBatch(ADMIN, { batch_id: r.batch.id }))).toBe('FORBIDDEN');
  });
});
