/**
 * @file    searchable-pdf.service.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the searchable PDF rule. In plain words: the copy with the invisible text layer becomes a new version of the same document and the original version is kept and linked; unreadable pages are listed; callers without the right, another tenant and documents with nothing to recognise are refused; the text of the words never reaches the audit entry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-006
 * @ac       AC-OCR-19, AC-OCR-20, AC-OCR-21, AC-OCR-22, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-006-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { NativePdfReader } from '../extraction/native-pdf-reader';
import { StandInBitmapEngine } from '../ocr/bitmap-engine';
import { InMemoryContent } from '../testing/in-memory-content';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { InMemoryOcrResults } from '../testing/in-memory-ocr';
import { InMemoryVersions } from '../testing/in-memory-versions';
import { buildScanPdf } from '../testing/scan-builder';
import type { ScanPageSpec } from '../testing/scan-builder';
import { DuplicateDetectionService } from './duplicate-detection.service';
import { OcrForScannedPagesService } from './ocr-for-scanned-pages.service';
import { SearchablePdfService } from './searchable-pdf.service';
import { SingleFileUploadService } from './single-file-upload.service';
import { TextExtractionService } from './text-extraction.service';
import { VersionManagementService } from './version-management.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, role: 'A4' };
const VIEWER = { ...TA, role: 'A5' };
const OTHER = { userId: '00000000-0000-4000-8000-0000000000b1', tenantId: T2, role: 'A4' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

async function build(pages: ScanPageSpec[]) {
  const docs = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const jobs = new FakeJobStart();
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } };
  const idempotency = { intercept: async <T>(_t: string, _k: string, run: () => Promise<T>): Promise<T> => run() };
  const settings = { of: async () => ({ defaultProfile: 'extract_and_structure', maxUploadBytes: 25 * 1024 * 1024, enabledModules: ['documents'], duplicatePolicy: 'allow' as const, reuseDuplicateResults: false, allowedHosts: [], maxPages: 5000, maxBatchFiles: 20, maxBatchBytes: 50_000_000 }) } as never;
  const upload = new SingleFileUploadService(docs, storage, jobs, { statusOf: async () => 'active' }, new RequestValidator(), audit, idempotency as never, settings, new DuplicateDetectionService(docs));
  const made = await upload.createDocument(TA, { fields: { title: 'Scan' }, file: { name: 'scan.pdf', contentType: 'application/pdf', bytes: buildScanPdf(pages) } });
  const text = new TextExtractionService(new InMemoryContent(), docs, storage, new NativePdfReader(), { statusOf: async () => 'active' }, new RequestValidator(), audit);
  const ocr = new OcrForScannedPagesService(text, new InMemoryOcrResults(), docs, storage, new StandInBitmapEngine(), { of: async () => ({ languages: ['en'] }) }, audit);
  const versions = new InMemoryVersions(docs);
  const versionService = new VersionManagementService(versions, docs, storage, jobs, { statusOf: async () => 'active' }, new RequestValidator(), audit, idempotency as never, settings);
  return { service: new SearchablePdfService(ocr, docs, storage, versionService, audit), versionService, id: made.document.id, storage, docs, written, jobs };
}
const SCANS: ScanPageSpec[] = [{ lines: [{ x: 30, y: 40, text: 'HELLO WORLD' }] }, { jpeg: true }, { lines: [{ x: 30, y: 40, text: 'PAGE THREE' }] }];

describe('makeSearchable (US-OCR01-006)', () => {
  it('stores the copy with the text layer as a new version of the same document and keeps the original version (AC-OCR-21)', async () => {
    const s = await build(SCANS);
    const r = await s.service.makeSearchable(TA, { document_id: s.id });
    expect(r).toMatchObject({ documentId: s.id, version: 2, pagesMade: [1, 3] });
    expect(r.pagesLeft).toEqual([{ page: 2, reason: expect.stringMatching(/does not open/) }]);
    const list = await s.versionService.listDocumentVersions(TA, { document_id: s.id }, {});
    expect(list.items.map((v) => [v.version, v.originalName, v.current])).toEqual([[2, 'scan-searchable.pdf', true], [1, 'scan.pdf', false]]);
    expect(s.jobs.started.at(-1)).toMatchObject({ documentId: s.id });
  });
  it('gives a file whose text can be read from the new version and whose original bytes are unchanged (AC-OCR-19, AC-OCR-20)', async () => {
    const s = await build(SCANS);
    await s.service.makeSearchable(TA, { document_id: s.id });
    const current = await s.docs.find(T1, s.id);
    const bytes = await s.storage.read(T1, current?.storageKey as string);
    const read = await new NativePdfReader().extract(bytes);
    expect(read.pages[0].blocks.map((b) => b.text)).toEqual(['HELLO WORLD']);
    expect(read.pages[2].blocks.map((b) => b.text)).toEqual(['PAGE THREE']);
    expect(Buffer.compare(bytes.subarray(0, buildScanPdf(SCANS).length), buildScanPdf(SCANS))).toBe(0);
  });
  it('writes one audit entry that holds counts and versions but no words', async () => {
    const s = await build(SCANS);
    await s.service.makeSearchable(TA, { document_id: s.id });
    const mine = s.written.filter((e) => e.action === 'document.searchable_pdf_made');
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ result: 'success', targetId: s.id, detail: { version: 2, from_version: 1, pages_made: 2, pages_left: 1 } });
    expect(JSON.stringify(s.written)).not.toMatch(/HELLO|WORLD|THREE/);
  });
  it('refuses a document with nothing recognised, naming why, and adds no version (AC-OCR-22)', async () => {
    const s = await build([{ jpeg: true }, {}]);
    const e = await s.service.makeSearchable(TA, { document_id: s.id }).then(() => undefined, (x: { message: string; fields?: Array<{ field: string; problem: string }> }) => x);
    expect(e?.message).toBe('VALIDATION_FAILED');
    expect(e?.fields?.[0]).toMatchObject({ field: 'document_id' });
    expect((await s.versionService.listDocumentVersions(TA, { document_id: s.id }, {})).items).toHaveLength(1);
  });
  it('refuses a caller who may not add versions, another tenant and an unknown document', async () => {
    const s = await build(SCANS);
    expect(await code(s.service.makeSearchable(VIEWER, { document_id: s.id }))).toBe('FORBIDDEN');
    expect(await code(s.service.makeSearchable(OTHER, { document_id: s.id }))).toBe('NOT_FOUND');
    expect(await code(s.service.makeSearchable(TA, { document_id: '00000000-0000-4000-8000-0000000000ff' }))).toBe('NOT_FOUND');
    expect((await s.versionService.listDocumentVersions(TA, { document_id: s.id }, {})).items).toHaveLength(1);
  });
});
