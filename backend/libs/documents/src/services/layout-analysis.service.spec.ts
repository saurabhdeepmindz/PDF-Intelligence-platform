/**
 * @file    layout-analysis.service.spec.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tests of the layout route. In plain words: the layout shares the reading kept for the text route, each block has a type and a confidence, another tenant sees nothing, and the same refusals apply as for the text route.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-002
 * @ac       AC-EXT-06, AC-EXT-07, AC-EXT-08, AC-EXT-09, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-02
 * @subtask  ST-EXT01-002-BE-02
 */


import { RequestValidator } from '@pdf/security';
import type { ContentExtractorPort } from '../extraction/content-model';
import { NativePdfReader } from '../extraction/native-pdf-reader';
import { InMemoryContent } from '../testing/in-memory-content';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { buildPdf } from '../testing/pdf-builder';
import { DuplicateDetectionService } from './duplicate-detection.service';
import { LayoutAnalysisService } from './layout-analysis.service';
import { SingleFileUploadService } from './single-file-upload.service';
import { TextExtractionService } from './text-extraction.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, role: 'A4' };
const OTHER = { userId: '00000000-0000-4000-8000-0000000000b1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

async function build(bytes = buildPdf([{ items: [{ x: 72, y: 700, text: 'Main heading', size: 20, font: 'F2' }, { x: 72, y: 660, text: 'Ordinary body words of the text.', size: 11 }, { x: 72, y: 640, text: 'More ordinary body words of the text.', size: 11 }] }])) {
  let calls = 0;
  const reader = new NativePdfReader();
  const extractor: ContentExtractorPort = { engine: reader.engine, extract: async (b) => { calls += 1; return reader.extract(b); } };
  const docs = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } };
  const idempotency = { intercept: async <T>(_t: string, _k: string, run: () => Promise<T>): Promise<T> => run() };
  const settings = { of: async () => ({ defaultProfile: 'extract_and_structure', maxUploadBytes: 25 * 1024 * 1024, enabledModules: ['documents'], duplicatePolicy: 'allow' as const, reuseDuplicateResults: false, allowedHosts: [], maxPages: 5000 }) } as never;
  const upload = new SingleFileUploadService(docs, storage, new FakeJobStart(), { statusOf: async () => 'active' }, new RequestValidator(), audit, idempotency as never, settings, new DuplicateDetectionService(docs));
  const made = await upload.createDocument(TA, { fields: { title: 'Report' }, file: { name: 'r.pdf', contentType: 'application/pdf', bytes } });
  const text = new TextExtractionService(new InMemoryContent(), docs, storage, extractor, { statusOf: async () => 'active' }, new RequestValidator(), audit);
  return { text, layout: new LayoutAnalysisService(text), id: made.document.id, calls: () => calls, written };
}

describe('getContentLayout (API-CNT-02)', () => {
  it('gives each block its type, confidence, column, box and font, the columns of the page and the styles of the document', async () => {
    const s = await build();
    const r = await s.layout.getContentLayout(TA, { document_id: s.id }, {});
    expect(r).toMatchObject({ documentId: s.id, version: 1, unit: 'pt', origin: 'top-left', pageCount: 1 });
    expect(r.pages[0]).toMatchObject({ columns: 1, bodySize: 11 });
    expect(r.pages[0].blocks.map((b) => [b.text, b.type])).toEqual([['Main heading', 'title'], ['Ordinary body words of the text.', 'paragraph'], ['More ordinary body words of the text.', 'paragraph']]);
    expect(r.pages[0].blocks[0]).toMatchObject({ id: 'p1-b1', confidence: 0.85, review: false, column: 1, font: { typeface: 'Helvetica-Bold', bold: true } });
    expect(r.styles[0]).toMatchObject({ size: 11, bold: false });
    expect(r.styles.map((x) => x.size)).toContain(20);
  });
  it('gives the outline of the file, or says it has none', async () => {
    const s = await build();
    expect((await s.layout.getContentLayout(TA, { document_id: s.id }, {})).outline).toEqual({ source: 'none', items: [], tagged: false, tagHeadings: [] });
    const withMarks = await build(buildPdf([{ items: [{ x: 72, y: 700, text: 'Body' }] }], { outline: [{ title: 'Start', level: 1, page: 1 }] }));
    expect((await withMarks.layout.getContentLayout(TA, { document_id: withMarks.id }, {})).outline).toMatchObject({ source: 'bookmarks', items: [{ title: 'Start', level: 1, page: 1 }] });
  });
  it('shares the reading kept for the text route: the file is read once for both', async () => {
    const s = await build();
    await s.text.getContentText(TA, { document_id: s.id }, {});
    await s.layout.getContentLayout(TA, { document_id: s.id }, {});
    expect(s.calls()).toBe(1);
    expect(s.written.filter((w) => w.action === 'document.content_extracted')).toHaveLength(1);
  });
  it('refuses another tenant, the platform administrator, a wrong identifier and an unknown query field', async () => {
    const s = await build();
    expect(await code(s.layout.getContentLayout(OTHER, { document_id: s.id }, {}))).toBe('NOT_FOUND');
    expect(await code(s.layout.getContentLayout(ADMIN, { document_id: s.id }, {}))).toBe('FORBIDDEN');
    expect(await code(s.layout.getContentLayout(TA, { document_id: 'x' }, {}))).toBe('VALIDATION_FAILED');
    expect(await code(s.layout.getContentLayout(TA, { document_id: s.id }, { page: '1' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.layout.getContentLayout(TA, { document_id: s.id }, { remove_noise: 'false' }))).toBe('VALIDATION_FAILED');
  });
});
