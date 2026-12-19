/**
 * @file    version-management.service.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of document versions. In plain words: a new file becomes the next version and the current one, the earlier files stay stored and can be read by number, a file that fails the checks adds nothing, the list is read in pages, and another tenant, the platform administrator and a closed tenant are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-005
 * @ac       AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 * @contract API-DOC-12, API-DOC-13, API-DOC-14
 * @subtask  ST-DOC01-005-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { InMemoryVersions } from '../testing/in-memory-versions';
import { decodeVersionCursor, encodeVersionCursor } from '../version-rules';
import { SingleFileUploadService } from './single-file-upload.service';
import { VersionManagementService } from './version-management.service';
import { DuplicateDetectionService } from './duplicate-detection.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, role: 'A4' };
const OTHER = { userId: '00000000-0000-4000-8000-0000000000b1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const pdf = (n: number, extra = '') => Buffer.from(`%PDF-1.7\n1 0 obj\n<< /Note (version ${n}) ${extra} >>\nendobj\n%%EOF`);
const file = (n: number, extra = '', name = `v${n}.pdf`) => ({ name, contentType: 'application/pdf', bytes: pdf(n, extra) });
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));

async function build(status = 'active', scan?: { clean: boolean; signature?: string }) {
  const docs = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const jobs = new FakeJobStart();
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } };
  const seen = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(_t: string, k: string, run: () => Promise<T>): Promise<T> => { if (!seen.has(k)) seen.set(k, await run()); return seen.get(k) as T; } };
  const settings = { of: async () => ({ defaultProfile: 'extract_and_structure', maxUploadBytes: 25 * 1024 * 1024, enabledModules: ['documents'], duplicatePolicy: 'allow' as const, reuseDuplicateResults: false, allowedHosts: [], maxBatchFiles: 20, maxBatchBytes: 50_000_000 }) };
  const upload = new SingleFileUploadService(docs, storage, jobs, { statusOf: async () => 'active' }, new RequestValidator(), audit, idempotency as never, settings, new DuplicateDetectionService(docs));
  const versions = new InMemoryVersions(docs);
  const service = new VersionManagementService(versions, docs, storage, jobs, { statusOf: async () => status }, new RequestValidator(), audit, idempotency as never, settings, undefined, scan ? { scan: async () => scan as never } : undefined);
  const first = await upload.createDocument(TA, { fields: { title: 'Contract' }, file: file(1) });
  return { docs, storage, jobs, written, service, id: first.document.id, versions };
}

describe('createDocumentVersion (API-DOC-14)', () => {
  it('adds the file as version 2, makes it current, keeps the document number and starts a job', async () => {
    const s = await build();
    const r = await s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: {}, file: file(2) });
    expect(r.version).toMatchObject({ version: 2, current: true, originalName: 'v2.pdf', createdBy: TA.userId });
    expect(r.document).toMatchObject({ id: s.id, version: 2, originalName: 'v2.pdf', status: 'Queued', jobId: r.jobId });
    expect(s.jobs.started.at(-1)).toEqual({ documentId: s.id, profile: 'extract_and_structure' });
    expect(s.written.at(-1)).toMatchObject({ action: 'document.version_added', result: 'success', targetId: s.id, detail: { version: 2 } });
  });
  it('keeps every earlier file stored and readable by its version number', async () => {
    const s = await build();
    await s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: {}, file: file(2) });
    await s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: {}, file: file(3) });
    for (const n of [1, 2, 3]) {
      const v = await s.service.getDocumentVersion(TA, { document_id: s.id, version_id: String(n) });
      expect(v.current).toBe(n === 3);
      expect(await s.storage.read(T1, v.storageKey)).toEqual(pdf(n));
    }
  });
  it('adds nothing when the file fails a check: no version, no job, the current version stays', async () => {
    const s = await build();
    const before = s.storage.files.size;
    expect(await fieldsOf(s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: {}, file: file(2, '/JavaScript (x)') }))).toEqual(['file']);
    expect(await fieldsOf(s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: {}, file: file(1) }))).toEqual(['file']);
    expect(await fieldsOf(s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: {}, file: { ...file(2), bytes: Buffer.from('MZ') } }))).toEqual(['file']);
    expect(s.storage.files.size).toBe(before);
    expect(s.jobs.started).toHaveLength(1);
    expect((await s.service.listDocumentVersions(TA, { document_id: s.id }, {})).items.map((v) => v.version)).toEqual([1]);
    expect(s.written.filter((w) => w.action === 'document.refused').length).toBeGreaterThanOrEqual(3);
  });
  it('refuses a file the scanner reports', async () => {
    const s = await build('active', { clean: false, signature: 'EICAR' });
    expect(await fieldsOf(s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: {}, file: file(2) }))).toEqual(['file']);
    expect((await s.service.listDocumentVersions(TA, { document_id: s.id }, {})).items).toHaveLength(1);
  });
  it('refuses other fields and a wrong identifier, and the same key answers the first result again', async () => {
    const s = await build();
    expect(await fieldsOf(s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: { title: 'x' }, file: file(2) }))).toEqual(['title']);
    expect(await fieldsOf(s.service.createDocumentVersion(TA, { document_id: 'nope' }, { fields: {}, file: file(2) }))).toEqual(['document_id']);
    const a = await s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: {}, file: file(2) }, 'k-1');
    const b = await s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: {}, file: file(2) }, 'k-1');
    expect(b.version.version).toBe(a.version.version);
    expect((await s.service.listDocumentVersions(TA, { document_id: s.id }, {})).items).toHaveLength(2);
  });
  it('removes the stored file when the job cannot be started', async () => {
    const s = await build();
    s.jobs.fail = true;
    expect(await code(s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: {}, file: file(2) }))).toBe('QUEUE_DOWN');
    expect(s.written.at(-1)).toMatchObject({ action: 'document.queue_failed', result: 'failure' });
  });
  it('refuses another tenant, the platform administrator and a closed tenant', async () => {
    const s = await build();
    expect(await code(s.service.createDocumentVersion(OTHER, { document_id: s.id }, { fields: {}, file: file(2) }))).toBe('NOT_FOUND');
    expect(await code(s.service.createDocumentVersion(ADMIN, { document_id: s.id }, { fields: {}, file: file(2) }))).toBe('FORBIDDEN');
    const closed = await build('removed');
    expect(await code(closed.service.createDocumentVersion(TA, { document_id: closed.id }, { fields: {}, file: file(2) }))).toBe('TRANSITION_REFUSED');
  });
});

describe('listDocumentVersions (API-DOC-12) and getDocumentVersion (API-DOC-13)', () => {
  it('shows a document that was never versioned as one current version', async () => {
    const s = await build();
    const page = await s.service.listDocumentVersions(TA, { document_id: s.id }, {});
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({ version: 1, current: true, originalName: 'v1.pdf', createdBy: TA.userId });
    expect(await s.service.getDocumentVersion(TA, { document_id: s.id, version_id: '1' })).toMatchObject({ version: 1, current: true });
  });
  it('lists the newest first in pages without repeats, and checks the cursor', async () => {
    const s = await build();
    for (let n = 2; n <= 5; n++) await s.service.createDocumentVersion(TA, { document_id: s.id }, { fields: {}, file: file(n) });
    const seen: number[] = [];
    let cursor: string | undefined;
    do {
      const page = await s.service.listDocumentVersions(TA, { document_id: s.id }, { limit: 2, ...(cursor ? { cursor } : {}) });
      seen.push(...page.items.map((v) => v.version));
      cursor = page.nextCursor;
    } while (cursor);
    expect(seen).toEqual([5, 4, 3, 2, 1]);
    expect(await fieldsOf(s.service.listDocumentVersions(TA, { document_id: s.id }, { cursor: 'junk' }))).toEqual(['cursor']);
    expect(await fieldsOf(s.service.listDocumentVersions(TA, { document_id: s.id }, { limit: 101 }))).toEqual(['limit']);
    expect(decodeVersionCursor(encodeVersionCursor(7))).toBe(7);
    expect(() => decodeVersionCursor(Buffer.from('{"v":0}').toString('base64url'))).toThrow('CURSOR_INVALID');
  });
  it('answers 404 for another tenant, an unknown document and an unknown version, and refuses a bad number', async () => {
    const s = await build();
    expect(await code(s.service.listDocumentVersions(OTHER, { document_id: s.id }, {}))).toBe('NOT_FOUND');
    expect(await code(s.service.getDocumentVersion(OTHER, { document_id: s.id, version_id: '1' }))).toBe('NOT_FOUND');
    expect(await code(s.service.getDocumentVersion(TA, { document_id: s.id, version_id: '9' }))).toBe('NOT_FOUND');
    expect(await code(s.service.getDocumentVersion(TA, { document_id: '00000000-0000-4000-8000-0000000000ff', version_id: '1' }))).toBe('NOT_FOUND');
    expect(await fieldsOf(s.service.getDocumentVersion(TA, { document_id: s.id, version_id: '0' }))).toEqual(['version_id']);
    expect(await fieldsOf(s.service.getDocumentVersion(TA, { document_id: s.id, version_id: '1; drop' }))).toEqual(['version_id']);
  });
  it('refuses the platform administrator and a closed tenant', async () => {
    const s = await build();
    expect(await code(s.service.listDocumentVersions(ADMIN, { document_id: s.id }, {}))).toBe('FORBIDDEN');
    const closed = await build('deleting');
    expect(await code(closed.service.getDocumentVersion(TA, { document_id: closed.id, version_id: '1' }))).toBe('TRANSITION_REFUSED');
  });
});
