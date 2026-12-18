/**
 * @file    single-file-upload.service.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the single file upload. In plain words: a good PDF is kept and queued, a wrong request changes nothing, a repeat has one effect, and every outcome is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-01
 * @subtask  ST-ING01-001-BE-02
 */


import { DuplicateDetectionService } from './duplicate-detection.service';
import { RequestValidator } from '@pdf/security';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { SingleFileUploadService } from './single-file-upload.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const PDF = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF');
const FILE = { name: 'C:\\temp\\report.pdf', contentType: 'application/pdf', bytes: PDF };
const GOOD = { fields: { title: 'Q3 report', description: 'Quarterly numbers', tags: ['finance'], metadata: { customer_ref: 'C-1' } }, file: FILE };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));

function build(status = 'active', modules: string[] = ['documents', 'workflows'], maxBytes = 25 * 1024 * 1024, defaultProfile = 'extract_and_structure', policy: 'allow' | 'refuse' | 'new_version' | 'link' = 'allow') {
  const repo = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const jobs = new FakeJobStart();
  const written: Record<string, unknown>[] = [];
  const seen = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(_t: string, k: string, run: () => Promise<T>): Promise<T> => { if (!seen.has(k)) seen.set(k, await run()); return seen.get(k) as T; } };
  const service = new SingleFileUploadService(repo, storage, jobs, { statusOf: async () => status }, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never, { of: async () => ({ defaultProfile, maxUploadBytes: maxBytes, enabledModules: modules, duplicatePolicy: policy, reuseDuplicateResults: false, allowedHosts: [], maxBatchFiles: 20, maxBatchBytes: 50_000_000 }) }, new DuplicateDetectionService(repo));
  return { repo, storage, jobs, written, service };
}

describe('createDocument (API-DOC-01)', () => {
  it('keeps the file, queues a job and answers with the document number and the job', async () => {
    const s = build();
    const r = await s.service.createDocument(TA, GOOD);
    expect(r.document).toMatchObject({ tenantId: T1, title: 'Q3 report', status: 'Queued', profile: 'extract_and_structure', originalName: 'report.pdf', sizeBytes: PDF.length, tags: ['finance'], metadata: { customer_ref: 'C-1' }, jobId: r.jobId });
    expect(r.document.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(s.storage.files.get(r.document.storageKey)).toEqual(PDF);
    expect(s.jobs.started).toEqual([{ documentId: r.document.id, profile: 'extract_and_structure' }]);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.uploaded', result: 'success', tenantId: T1, targetId: r.document.id });
  });
  it('keeps the profile the caller names and refuses one that does not exist', async () => {
    const s = build();
    expect((await s.service.createDocument(TA, { ...GOOD, fields: { ...GOOD.fields, profile: 'scanned_extract_only' } })).document.profile).toBe('scanned_extract_only');
    expect(await fieldsOf(s.service.createDocument(TA, { ...GOOD, fields: { ...GOOD.fields, profile: 'secret' } }))).toEqual(['profile']);
  });
  it('keeps the reference and owner and refuses ones that are too long', async () => {
    const s = build();
    expect((await s.service.createDocument(TA, { ...GOOD, fields: { ...GOOD.fields, external_ref: 'PO-1', owner: 'Finance' } })).document).toMatchObject({ externalRef: 'PO-1', owner: 'Finance' });
    expect(await fieldsOf(s.service.createDocument(TA, { ...GOOD, fields: { ...GOOD.fields, external_ref: 'x'.repeat(101), owner: '' } }))).toEqual(['external_ref', 'owner']);
  });
  it('refuses a request with no file or a long title, names every wrong field and stores nothing', async () => {
    const s = build();
    expect(await fieldsOf(s.service.createDocument(TA, { fields: { title: 'x'.repeat(201) } }))).toEqual(['title', 'file']);
    expect(await fieldsOf(s.service.createDocument(TA, { fields: { description: 'no title' }, file: FILE }))).toEqual(['title']);
    expect(await fieldsOf(s.service.createDocument(TA, { fields: { ...GOOD.fields, colour: 'red' }, file: FILE }))).toEqual(['colour']);
    expect(await fieldsOf(s.service.createDocument(TA, { fields: GOOD.fields, file: { ...FILE, bytes: Buffer.from('MZ') } }))).toEqual(['file']);
    expect(s.repo.rows).toHaveLength(0);
    expect(s.storage.files.size).toBe(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', result: 'refused' });
  });
  it('writes only field names, never the title or the bytes, in a refusal', async () => {
    const s = build();
    await code(s.service.createDocument(TA, { fields: { title: '' }, file: FILE }));
    expect(JSON.stringify(s.written)).not.toContain('%PDF');
  });
  it('refuses the platform administrator and unknown roles', async () => {
    const s = build();
    expect(await code(s.service.createDocument(ADMIN, GOOD))).toBe('FORBIDDEN');
    expect(await code(s.service.createDocument({ ...TA, role: 'A9' }, GOOD))).toBe('FORBIDDEN');
    expect(s.repo.rows).toHaveLength(0);
  });
  it('refuses a tenant that is being removed', async () => {
    expect(await code(build('deleting').service.createDocument(TA, GOOD))).toBe('TRANSITION_REFUSED');
  });
  it('has one effect for a repeat with the same key', async () => {
    const s = build();
    const a = await s.service.createDocument(TA, GOOD, 'k-1');
    const b = await s.service.createDocument(TA, GOOD, 'k-1');
    expect(b.document.id).toBe(a.document.id);
    expect(s.repo.rows).toHaveLength(1);
    expect(s.jobs.started).toHaveLength(1);
  });
  it('leaves the document Uploaded and records the failure when the queue is down', async () => {
    const s = build();
    s.jobs.fail = true;
    expect(await code(s.service.createDocument(TA, GOOD))).toBe('QUEUE_DOWN');
    expect(s.repo.rows[0].status).toBe('Uploaded');
    expect(s.written.at(-1)).toMatchObject({ action: 'document.queue_failed', result: 'failure' });
  });
});

describe('processing profile and tenant limits (API-PIP-06, tenant settings)', () => {
  it('uses the tenant default profile when none is named', async () => {
    const s = build('active', ['documents'], 25 * 1024 * 1024, 'extract_only');
    expect((await s.service.createDocument(TA, GOOD)).document.profile).toBe('extract_only');
  });
  it('refuses a profile that needs the workflows module when the tenant has not switched it on', async () => {
    const s = build('active', ['documents']);
    expect(await fieldsOf(s.service.createDocument(TA, { ...GOOD, fields: { ...GOOD.fields, profile: 'reviewed' } }))).toEqual(['profile']);
    expect(s.jobs.started).toEqual([]);
  });
  it('refuses a tenant default that the tenant may not use', async () => {
    const s = build('active', ['documents'], 25 * 1024 * 1024, 'scanned_reviewed');
    expect(await fieldsOf(s.service.createDocument(TA, GOOD))).toEqual(['profile']);
  });
  it('applies the size limit of the tenant when it is lower than the platform limit', async () => {
    const s = build('active', ['documents'], 10);
    expect(await code(s.service.createDocument(TA, GOOD))).toBe('PAYLOAD_TOO_LARGE');
  });
});

describe('duplicates (US-ING01-008)', () => {
  const again = (s: ReturnType<typeof build>, who = TA) => s.service.createDocument(who, GOOD);
  it('allow keeps both and tells the caller the number of the first document', async () => {
    const s = build();
    const first = await again(s);
    const second = await again(s);
    expect(second.duplicateOf).toBe(first.document.id);
    expect(second.document.id).not.toBe(first.document.id);
    expect(first.duplicateOf).toBeUndefined();
    expect(s.jobs.started).toHaveLength(2);
  });
  it('refuse stops the second upload, keeps nothing and writes the refusal', async () => {
    const s = build('active', ['documents'], 25 * 1024 * 1024, 'extract_and_structure', 'refuse');
    const first = await again(s);
    const failure = await again(s).catch((e) => e as Error & { hint?: string });
    expect((failure as Error).message).toBe('DUPLICATE_DOCUMENT');
    expect((failure as { hint?: string }).hint).toContain(first.document.id);
    expect(s.repo.rows).toHaveLength(1);
    expect(s.storage.files.size).toBe(1);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', result: 'refused', detail: { code: 'DUPLICATE_DOCUMENT' } });
  });
  it('new_version stores the file as the next version of the first document', async () => {
    const s = build('active', ['documents'], 25 * 1024 * 1024, 'extract_and_structure', 'new_version');
    const first = await again(s);
    const second = await again(s);
    const third = await again(s);
    expect(second.document).toMatchObject({ version: 2, originalId: first.document.id });
    expect(third.document).toMatchObject({ version: 3, originalId: first.document.id });
    expect(third.duplicateOf).toBe(first.document.id);
  });
  it('link keeps nothing new and answers with the first document', async () => {
    const s = build('active', ['documents'], 25 * 1024 * 1024, 'extract_and_structure', 'link');
    const first = await again(s);
    const second = await again(s);
    expect(second).toMatchObject({ linked: true, duplicateOf: first.document.id });
    expect(second.document.id).toBe(first.document.id);
    expect(s.repo.rows).toHaveLength(1);
    expect(s.jobs.started).toHaveLength(1);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.duplicate_linked' });
  });
  it('never compares documents of different tenants', async () => {
    const s = build('active', ['documents'], 25 * 1024 * 1024, 'extract_and_structure', 'refuse');
    await again(s);
    const other = await s.service.createDocument({ ...TA, tenantId: 'tenant-b', userId: 'tb-1' }, GOOD);
    expect(other.duplicateOf).toBeUndefined();
    expect(other.document.tenantId).toBe('tenant-b');
  });
});
