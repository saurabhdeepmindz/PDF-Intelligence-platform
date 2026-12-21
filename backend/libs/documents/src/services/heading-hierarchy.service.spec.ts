/**
 * @file    heading-hierarchy.service.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of the heading rule on real PDF files. In plain words: a report with numbered headings, bookmarks and body text gives its title and headings with levels, pages and places; a file of plain paragraphs is one section; other tenants and other roles are refused by the layout checks.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-001
 * @ac       AC-STR-01, AC-STR-02, AC-STR-03, AC-STR-04
 * @contract API-CNT-06
 * @subtask  ST-STR01-001-BE-01
 */


import { RequestValidator } from '@pdf/security';
import { NativePdfReader } from '../extraction/native-pdf-reader';
import { InMemoryContent } from '../testing/in-memory-content';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { buildPdf } from '../testing/pdf-builder';
import type { PageSpec } from '../testing/pdf-builder';
import type { BuildOptions } from '../testing/pdf-builder';
import { DuplicateDetectionService } from './duplicate-detection.service';
import { HeadingHierarchyService } from './heading-hierarchy.service';
import { LayoutAnalysisService } from './layout-analysis.service';
import { SingleFileUploadService } from './single-file-upload.service';
import { TextExtractionService } from './text-extraction.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, role: 'A4' };
const OTHER = { userId: '00000000-0000-4000-8000-0000000000b1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const body = (y: number, text = 'Ordinary body words of the text that go on for a while.') => ({ x: 72, y, text, size: 11 });
const REPORT: PageSpec[] = [
  { items: [{ x: 72, y: 715, text: 'Annual Report', size: 24, font: 'F2' }, { x: 72, y: 685, text: '1 Introduction', size: 16, font: 'F2' }, body(655), body(640), { x: 72, y: 610, text: '1.1 Purpose', size: 13, font: 'F2' }, body(580), body(565)] },
  { items: [{ x: 72, y: 715, text: '2 Results', size: 16, font: 'F2' }, body(690), body(675), { x: 72, y: 650, text: '2.1 Detail', size: 13, font: 'F2' }, body(620), body(605)] },
];

async function build(pages: PageSpec[] = REPORT, options: BuildOptions = {}) {
  const docs = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const audit = { write: async () => undefined };
  const idempotency = { intercept: async <T>(_t: string, _k: string, run: () => Promise<T>): Promise<T> => run() };
  const settings = { of: async () => ({ defaultProfile: 'extract_and_structure', maxUploadBytes: 25 * 1024 * 1024, enabledModules: ['documents'], duplicatePolicy: 'allow' as const, reuseDuplicateResults: false, allowedHosts: [], maxPages: 5000, maxBatchFiles: 20, maxBatchBytes: 50_000_000 }) } as never;
  const upload = new SingleFileUploadService(docs, storage, new FakeJobStart(), { statusOf: async () => 'active' }, new RequestValidator(), audit, idempotency as never, settings, new DuplicateDetectionService(docs));
  const made = await upload.createDocument(TA, { fields: { title: 'Report' }, file: { name: 'r.pdf', contentType: 'application/pdf', bytes: buildPdf(pages, options) } });
  const text = new TextExtractionService(new InMemoryContent(), docs, storage, new NativePdfReader(), { statusOf: async () => 'active' }, new RequestValidator(), audit);
  return { service: new HeadingHierarchyService(new LayoutAnalysisService(text)), id: made.document.id };
}

describe('HeadingHierarchyService (US-STR01-001)', () => {
  it('gives the title and the headings of a report with level, page and place', async () => {
    const s = await build();
    const r = await s.service.detect(TA, { document_id: s.id });
    expect(r).toMatchObject({ documentId: s.id, version: 1, single: false, note: null, title: { text: 'Annual Report', page: 1 } });
    expect(r.headings.map((h) => [h.text, h.level, h.page, h.source])).toEqual([['1 Introduction', 1, 1, 'numbering'], ['1.1 Purpose', 2, 1, 'numbering'], ['2 Results', 1, 2, 'numbering'], ['2.1 Detail', 2, 2, 'numbering']]);
    expect(r.headings.every((h) => h.id.startsWith('p') && h.bbox.width > 0)).toBe(true);
  });
  it('uses the bookmarks of the file for the levels when they name the headings', async () => {
    const s = await build(REPORT, { outline: [{ title: '1 Introduction', level: 1, page: 1 }, { title: '1.1 Purpose', level: 2, page: 1 }, { title: '2 Results', level: 1, page: 2 }, { title: '2.1 Detail', level: 2, page: 2 }] });
    const r = await s.service.detect(TA, { document_id: s.id });
    expect(r.headings.map((h) => [h.level, h.source])).toEqual([[1, 'bookmark'], [2, 'bookmark'], [1, 'bookmark'], [2, 'bookmark']]);
  });
  it('returns a file of plain paragraphs as one section with a note', async () => {
    const s = await build([{ items: [body(700), body(685), body(670)] }]);
    expect(await s.service.detect(TA, { document_id: s.id })).toMatchObject({ single: true, headings: [], note: expect.stringMatching(/one section/) });
  });
  it('is refused for another role, another tenant and an unknown document, as the layout route is', async () => {
    const s = await build();
    expect(await code(s.service.detect(ADMIN, { document_id: s.id }))).toBe('FORBIDDEN');
    expect(await code(s.service.detect(OTHER, { document_id: s.id }))).toBe('NOT_FOUND');
    expect(await code(s.service.detect(TA, { document_id: '00000000-0000-4000-8000-0000000000ff' }))).toBe('NOT_FOUND');
    expect(await code(s.service.detect(TA, { document_id: 'x' }))).toBe('VALIDATION_FAILED');
  });
});
