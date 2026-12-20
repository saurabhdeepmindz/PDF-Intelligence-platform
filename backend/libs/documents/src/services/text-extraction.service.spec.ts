/**
 * @file    text-extraction.service.spec.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tests of the text route. In plain words: the text of a document is read the first time and kept, another tenant sees nothing, the roles and the statuses that cannot read are refused, and the engine can be replaced.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { ContentUnreadable } from '../extraction/content-model';
import type { ContentExtractorPort } from '../extraction/content-model';
import { NativePdfReader } from '../extraction/native-pdf-reader';
import { InMemoryContent } from '../testing/in-memory-content';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { buildPdf } from '../testing/pdf-builder';
import { DuplicateDetectionService } from './duplicate-detection.service';
import { SingleFileUploadService } from './single-file-upload.service';
import { TextExtractionService } from './text-extraction.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, role: 'A4' };
const OTHER = { userId: '00000000-0000-4000-8000-0000000000b1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));

async function build(extractor: ContentExtractorPort = new NativePdfReader(), status = 'active', bytes = buildPdf([{ items: [{ x: 72, y: 700, text: 'Title' }, { x: 72, y: 600, text: 'Body text' }] }, { items: [{ x: 72, y: 700, text: 'Page two' }] }])) {
  const docs = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } };
  const idempotency = { intercept: async <T>(_t: string, _k: string, run: () => Promise<T>): Promise<T> => run() };
  const settings = { of: async () => ({ defaultProfile: 'extract_and_structure', maxUploadBytes: 25 * 1024 * 1024, enabledModules: ['documents'], duplicatePolicy: 'allow' as const, reuseDuplicateResults: false, allowedHosts: [], maxPages: 5000 }) } as never;
  const upload = new SingleFileUploadService(docs, storage, new FakeJobStart(), { statusOf: async () => 'active' }, new RequestValidator(), audit, idempotency as never, settings, new DuplicateDetectionService(docs));
  const made = await upload.createDocument(TA, { fields: { title: 'Report' }, file: { name: 'r.pdf', contentType: 'application/pdf', bytes } });
  const content = new InMemoryContent();
  const service = new TextExtractionService(content, docs, storage, extractor, { statusOf: async () => status }, new RequestValidator(), audit);
  return { service, content, docs, written, id: made.document.id };
}

describe('getContentText (API-CNT-01)', () => {
  it('gives every page with its text blocks, their boxes and the unit and origin of the positions', async () => {
    const s = await build();
    const r = await s.service.getContentText(TA, { document_id: s.id }, {});
    expect(r).toMatchObject({ documentId: s.id, version: 1, unit: 'pt', origin: 'top-left', pageCount: 2 });
    expect(r.pages.map((p) => p.blocks.map((b) => b.text))).toEqual([['Title', 'Body text'], ['Page two']]);
    expect(r.pages[0].blocks[0].bbox).toMatchObject({ x: 72, y: expect.any(Number), width: expect.any(Number), height: 12 });
  });
  it('reads the file the first time, keeps the content and writes one audit entry; a second call reads nothing again', async () => {
    let calls = 0;
    const counting: ContentExtractorPort = { engine: new NativePdfReader().engine, extract: async (b) => { calls += 1; return new NativePdfReader().extract(b); } };
    const s = await build(counting);
    await s.service.getContentText(TA, { document_id: s.id }, {});
    await s.service.getContentText(TA, { document_id: s.id }, {});
    expect(calls).toBe(1);
    expect(s.content.rows).toHaveLength(1);
    expect(s.written.filter((w) => w.action === 'document.content_extracted')).toEqual([expect.objectContaining({ tenantId: T1, targetId: s.id, result: 'success', detail: { version: 1, pages: 2, engine: 'native-light-4', reread: false } })]);
  });
  it('can be served by another engine without a change in the form of the answer (AC-EXT-05)', async () => {
    const other: ContentExtractorPort = { engine: 'other-engine-9', extract: async () => ({ engine: 'other-engine-9', pages: [{ page: 1, width: 100, height: 100, blocks: [{ text: 'From another engine', bbox: { x: 1, y: 2, width: 3, height: 4 }, size: 4, font: { typeface: 'X', bold: false, italic: false, color: '#000000' } }] }] }) };
    const s = await build(other);
    const r = await s.service.getContentText(TA, { document_id: s.id }, {});
    expect(r).toMatchObject({ engine: 'other-engine-9', unit: 'pt', origin: 'top-left', pageCount: 1 });
    expect(r.pages[0].blocks[0].text).toBe('From another engine');
  });
  it('gives each block its font signals and cues, and each page its body size, with no second reading of the file (AC-EXT-10 to AC-EXT-13)', async () => {
    let calls = 0;
    const reader = new NativePdfReader();
    const s = await build({ engine: reader.engine, extract: async (b) => { calls += 1; return reader.extract(b); } }, 'active', buildPdf([{ items: [
      { x: 72, y: 740, text: 'A big heading', size: 24, font: 'F2', color: [0, 0, 1] }, { x: 72, y: 700, text: 'Ordinary words of the body text go here', size: 11 }, { x: 72, y: 680, text: 'More ordinary words of the body text', size: 11 }, { x: 72, y: 600, text: 'Slanted note', size: 11, font: 'F3' }] }]));
    const p = (await s.service.getContentText(TA, { document_id: s.id }, {})).pages[0];
    expect(p.bodySize).toBe(11);
    const by = Object.fromEntries(p.blocks.map((b) => [b.text, b]));
    expect(by['A big heading']).toMatchObject({ size: 24, font: { typeface: 'Helvetica-Bold', bold: true, color: '#0000ff' }, cues: { relativeSize: 2.18, larger: true, emphasised: true } });
    expect(by['Ordinary words of the body text go here'].cues).toEqual({ relativeSize: 1, larger: false, emphasised: false });
    expect(by['Slanted note']).toMatchObject({ font: { typeface: 'Times-Italic', italic: true }, cues: { emphasised: true } });
    expect(calls).toBe(1);
  });
  it('reads the file again when another engine is in place and keeps one row (the reading of the earlier engine is replaced)', async () => {
    const s = await build();
    await s.service.getContentText(TA, { document_id: s.id }, {});
    const newer: ContentExtractorPort = { engine: 'native-light-9', extract: async () => ({ engine: 'native-light-9', pages: [{ page: 1, width: 10, height: 10, blocks: [] }] }) };
    const again = new TextExtractionService(s.content, s.docs, { read: async () => buildPdf([{ items: [] }]) }, newer, { statusOf: async () => 'active' }, new RequestValidator(), { write: async (e: unknown) => { s.written.push(e as Record<string, unknown>); } });
    expect((await again.getContentText(TA, { document_id: s.id }, {})).engine).toBe('native-light-9');
    expect(s.content.rows).toHaveLength(1);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.content_extracted', detail: { reread: true, engine: 'native-light-9' } });
  });
  it('shows another tenant nothing: NOT_FOUND for a document it does not own, and no content is kept for it', async () => {
    const s = await build();
    expect(await code(s.service.getContentText(OTHER, { document_id: s.id }, {}))).toBe('NOT_FOUND');
    expect(s.content.rows).toHaveLength(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', tenantId: T2, detail: { code: 'NOT_FOUND', operation: 'content' } });
  });
  it('refuses the platform administrator, a wrong identifier, an unknown query field and a closed tenant', async () => {
    const s = await build();
    expect(await code(s.service.getContentText(ADMIN, { document_id: s.id }, {}))).toBe('FORBIDDEN');
    expect(await fieldsOf(s.service.getContentText(TA, { document_id: 'x' }, {}))).toEqual(['document_id']);
    expect(await fieldsOf(s.service.getContentText(TA, { document_id: s.id }, { extra: '1' }))).toEqual(['extra']);
    expect(await code(s.service.getContentText(TA, { document_id: s.id, extra: 1 }, {}))).toBe('VALIDATION_FAILED');
    const closed = await build(undefined, 'removed');
    expect(await code(closed.service.getContentText(TA, { document_id: closed.id }, {}))).toBe('TRANSITION_REFUSED');
  });
  it('refuses a document that is not usable (in quarantine or failed) and a file that cannot be read, naming the reason', async () => {
    const s = await build();
    s.docs.rows[0].status = 'Quarantined';
    expect(await fieldsOf(s.service.getContentText(TA, { document_id: s.id }, {}))).toEqual(['document_id']);
    const locked = await build({ engine: 'x', extract: async () => { throw new ContentUnreadable('is protected with a password; open it first'); } });
    const e = await locked.service.getContentText(TA, { document_id: locked.id }, {}).catch((x: Error & { fields?: { problem: string }[] }) => x);
    expect((e as Error).message).toBe('CONTENT_UNREADABLE');
    expect((e as { fields: { problem: string }[] }).fields[0].problem).toMatch(/password/);
    expect(locked.content.rows).toHaveLength(0);
  });
  it('does not hide an engine failure: any other error passes through and nothing is kept', async () => {
    const broken: ContentExtractorPort = { engine: 'broken', extract: async () => { throw new Error('engine down'); } };
    const s = await build(broken);
    expect(await code(s.service.getContentText(TA, { document_id: s.id }, {}))).toBe('engine down');
    expect(s.content.rows).toHaveLength(0);
    expect(new ContentUnreadable('x').message).toBe('CONTENT_UNREADABLE');
  });

  describe('noise removal (US-EXT01-004)', () => {
    const page = (n: number) => ({ items: [{ x: 72, y: 780, text: 'Annual Report', size: 9 }, { x: 72, y: 600, text: 'Body words of the text one.', size: 11 }, { x: 72, y: 580, text: 'Body words of the text two.', size: 11 }, { x: 300, y: 20, text: `Page ${n}`, size: 9 }] });
    const three = () => build(undefined, 'active', buildPdf([page(1), page(2), page(3)]));
    it('takes headers, footers and page numbers out of the body and lists them apart with their page and place (AC-EXT-14 to AC-EXT-16)', async () => {
      const s = await three();
      const r = await s.service.getContentText(TA, { document_id: s.id }, {});
      expect(r.noiseRemoval).toBe(true);
      expect(r.pages.map((p) => p.blocks.map((b) => b.text))).toEqual([0, 1, 2].map(() => ['Body words of the text one.', 'Body words of the text two.']));
      expect(r.removed).toHaveLength(6);
      expect(r.removed.filter((x) => x.page === 2).map((x) => [x.kind, x.text])).toEqual([['header', 'Annual Report'], ['page_number', 'Page 2']]);
      expect(r.removed[0].bbox).toMatchObject({ x: 72, width: expect.any(Number) });
      expect(r.pages[0].bodySize).toBe(11);
    });
    it('keeps everything in the body and lists nothing when the caller switches the removal off (AC-EXT-17)', async () => {
      const s = await three();
      const r = await s.service.getContentText(TA, { document_id: s.id }, { remove_noise: 'false' });
      expect(r.noiseRemoval).toBe(false);
      expect(r.removed).toEqual([]);
      expect(r.pages[0].blocks.map((b) => b.text)).toEqual(['Annual Report', 'Body words of the text one.', 'Body words of the text two.', 'Page 1']);
      expect(s.content.rows).toHaveLength(1);
    });
    it('refuses a wrong value of the switch', async () => {
      const s = await three();
      expect(await fieldsOf(s.service.getContentText(TA, { document_id: s.id }, { remove_noise: 'maybe' }))).toEqual(['remove_noise']);
    });
  });
});
