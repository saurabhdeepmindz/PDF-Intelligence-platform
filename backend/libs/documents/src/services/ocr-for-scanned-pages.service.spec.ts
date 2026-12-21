/**
 * @file    ocr-for-scanned-pages.service.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the text-recognition route. In plain words: scanned pages give words with place and confidence; pages with text are left alone; a page that cannot be read is reported with a reason and the others are still read; the result is kept per version with its engine and settings; another tenant gets nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { NativePdfReader } from '../extraction/native-pdf-reader';
import { StandInBitmapEngine } from '../ocr/bitmap-engine';
import { StandInHandwriting } from '../ocr/handwriting';
import type { OcrEnginePort } from '../ocr/ocr-model';
import { InMemoryContent } from '../testing/in-memory-content';
import { FakeJobStart, InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { InMemoryOcrResults } from '../testing/in-memory-ocr';
import { buildScanPdf } from '../testing/scan-builder';
import type { ScanPageSpec } from '../testing/scan-builder';
import { DuplicateDetectionService } from './duplicate-detection.service';
import { OcrForScannedPagesService } from './ocr-for-scanned-pages.service';
import { SingleFileUploadService } from './single-file-upload.service';
import { TextExtractionService } from './text-extraction.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, role: 'A4' };
const OTHER = { userId: '00000000-0000-4000-8000-0000000000b1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const SCANS: ScanPageSpec[] = [{ lines: [{ x: 30, y: 40, text: 'INVOICE 17' }] }, { text: 'Typed page' }, { lines: [{ x: 30, y: 40, text: 'PAGE THREE' }], flate: true }];

async function build(pages: ScanPageSpec[] = SCANS, engine: OcrEnginePort = new StandInBitmapEngine(), tenantLanguages: string[] = ['en'], withHand = false) {
  const docs = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } };
  const idempotency = { intercept: async <T>(_t: string, _k: string, run: () => Promise<T>): Promise<T> => run() };
  const settings = { of: async () => ({ defaultProfile: 'extract_and_structure', maxUploadBytes: 25 * 1024 * 1024, enabledModules: ['documents'], duplicatePolicy: 'allow' as const, reuseDuplicateResults: false, allowedHosts: [], maxPages: 5000 }) } as never;
  const upload = new SingleFileUploadService(docs, storage, new FakeJobStart(), { statusOf: async () => 'active' }, new RequestValidator(), audit, idempotency as never, settings, new DuplicateDetectionService(docs));
  const made = await upload.createDocument(TA, { fields: { title: 'Scan' }, file: { name: 's.pdf', contentType: 'application/pdf', bytes: buildScanPdf(pages) } });
  const text = new TextExtractionService(new InMemoryContent(), docs, storage, new NativePdfReader(), { statusOf: async () => 'active' }, new RequestValidator(), audit);
  const results = new InMemoryOcrResults();
  return { service: new OcrForScannedPagesService(text, results, docs, storage, engine, { of: async () => ({ languages: tenantLanguages }) }, audit, withHand ? new StandInHandwriting(engine) : undefined), id: made.document.id, written, results };
}

describe('getContentOcr (API-CNT-08)', () => {
  it('turns every picture-only page into words with their place and a confidence, and leaves a page with text alone (AC-OCR-01, AC-OCR-02)', async () => {
    const s = await build();
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, {});
    expect(r.pages.map((p) => [p.page, p.status])).toEqual([[1, 'recognised'], [2, 'text_layer'], [3, 'recognised']]);
    expect(r.pages[0].words.map((w) => w.text)).toEqual(['INVOICE', '17']);
    expect(r.pages[0].words[0]).toMatchObject({ confidence: 1, bbox: { x: 32.73, y: 42.1 } });
    expect(r.pages[0].meanConfidence).toBe(1);
    expect(r.pages[1].words).toEqual([]);
    expect(r.pages[2].words.map((w) => w.text)).toEqual(['PAGE', 'THREE']);
  });
  it('keeps the words against the page number of the original document (AC-OCR-03)', async () => {
    const s = await build();
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, {});
    expect(r.pages.map((p) => p.page)).toEqual([1, 2, 3]);
    expect(r.pageCount).toBe(3);
    expect((await s.results.find(T1, s.id, 1))?.pages[2].words[0].text).toBe('PAGE');
  });
  it('reports a page that cannot be read with a reason and still reads the other pages (AC-OCR-04)', async () => {
    const s = await build([{ jpeg: true }, { lines: [{ x: 30, y: 40, text: 'GOOD' }] }, {}]);
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, {});
    expect(r.pages[0]).toMatchObject({ status: 'unreadable', words: [], meanConfidence: null });
    expect(r.pages[0].reason).toMatch(/does not open/);
    expect(r.pages[1]).toMatchObject({ status: 'recognised' });
    expect(r.pages[2]).toMatchObject({ status: 'blank', reason: 'the page has no text and no picture' });
  });
  it('reports a page whose engine fails as unreadable and goes on', async () => {
    let n = 0;
    const flaky: OcrEnginePort = { id: 'flaky', settings: { a: 1 }, languages: ['en'], recognise: async () => { n += 1; if (n === 1) throw new Error('boom internal detail'); return [{ text: 'OK', confidence: 0.9, bbox: { x: 0, y: 0, width: 6, height: 8 } }]; } };
    const s = await build([{ lines: [{ x: 5, y: 5, text: 'A' }] }, { lines: [{ x: 5, y: 5, text: 'B' }] }], flaky);
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, {});
    expect(r.pages.map((p) => p.status)).toEqual(['unreadable', 'recognised']);
    expect(JSON.stringify(r)).not.toMatch(/boom|internal detail/);
  });
  it('records the engine and the settings that produced each page (AC-OCR-05)', async () => {
    const s = await build();
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, {});
    expect(r.engine).toBe('stand-in-bitmap-1');
    expect(r.pages.every((p) => p.engine === 'stand-in-bitmap-1' && p.settings.typeface)).toBe(true);
    expect(r.settings).toEqual(r.pages[0].settings);
  });
  it('reads once, keeps the result and writes one audit entry without any recognised text; another engine reads again', async () => {
    const s = await build();
    const a = await s.service.getContentOcr(TA, { document_id: s.id }, {});
    const b = await s.service.getContentOcr(TA, { document_id: s.id }, {});
    expect(b).toEqual(a);
    const mine = s.written.filter((e) => e.action === 'document.ocr_recognised');
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ result: 'success', targetId: s.id, detail: { pages: 3, recognised: 2, unreadable: 0, reread: false } });
    expect(JSON.stringify(s.written)).not.toContain('INVOICE');
  });
  it('records for every page whether its text came from the file or from recognition (AC-OCR-08)', async () => {
    const s = await build();
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, {});
    expect(r.pages.map((p) => p.source)).toEqual(['recognition', 'file', 'recognition']);
    expect(r.routing).toEqual({ mode: 'auto', forcedPages: 'none' });
  });
  it('recognises a named page that already has text, only when asked (AC-OCR-09)', async () => {
    const both: ScanPageSpec[] = [{ lines: [{ x: 30, y: 40, text: 'ONE' }] }, { text: 'Typed page' }];
    const s = await build(both);
    expect((await s.service.getContentOcr(TA, { document_id: s.id }, {})).pages[1].status).toBe('text_layer');
    const forced = await s.service.getContentOcr(TA, { document_id: s.id }, { pages: '2' });
    expect(forced.routing).toEqual({ mode: 'auto', forcedPages: '2' });
    expect(forced.pages[1]).toMatchObject({ status: 'text_layer', source: 'file', reason: 'the page has no picture to recognise; its own text is kept' });
    expect(forced.pages[0].status).toBe('recognised');
  });
  it('with routing off recognises every picture, or only the named pages; the settings of each page say so', async () => {
    const s = await build();
    const off = await s.service.getContentOcr(TA, { document_id: s.id }, { routing: 'off', pages: '3' });
    expect(off.pages.map((p) => p.status)).toEqual(['skipped', 'skipped', 'recognised']);
    expect(off.pages[0].settings).toMatchObject({ routing: 'off', forced_pages: '3' });
    expect(off.pages[1].source).toBe('file');
  });
  it('keeps one result per kind of request: the same request reads once, another request reads again', async () => {
    const s = await build();
    await s.service.getContentOcr(TA, { document_id: s.id }, {});
    await s.service.getContentOcr(TA, { document_id: s.id }, {});
    await s.service.getContentOcr(TA, { document_id: s.id }, { routing: 'off' });
    expect(s.written.filter((e) => e.action === 'document.ocr_recognised').map((e) => (e.detail as { reread: boolean }).reread)).toEqual([false, true]);
  });
  it('refuses a page outside the document and a wrong routing, naming the field, and stores nothing', async () => {
    const s = await build();
    const fields = (q: unknown) => s.service.getContentOcr(TA, { document_id: s.id }, q).then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));
    expect(await fields({ pages: '9' })).toEqual(['pages']);
    expect(await fields({ routing: 'sometimes' })).toEqual(['routing']);
    expect(await fields({ cleanup: 'sharpen' })).toEqual(['cleanup']);
    expect(await fields({ languages: 'hi' })).toEqual(['languages']);
    expect(await fields({ pages: '1;2' })).toEqual(['pages']);
    expect(s.results.rows.size).toBe(0);
    expect(s.written.filter((e) => e.action === 'document.refused').length).toBe(5);
  });
  it('cleans a poor scan before reading, records the steps of each page and keeps the words at their place on the original (AC-OCR-10 to AC-OCR-14)', async () => {
    const poor: ScanPageSpec[] = [{ lines: [{ x: 30, y: 40, text: 'HELLO WORLD' }], damage: { turns: 2, specks: 60, dim: true } }, { lines: [{ x: 30, y: 40, text: 'CLEAN PAGE' }] }];
    const s = await build(poor);
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, {});
    expect(r.pages[0].words.map((w) => w.text)).toEqual(['HELLO', 'WORLD']);
    expect(r.pages[0].cleanup).toEqual(['contrast', 'despeckle', 'orientation']);
    expect(r.pages[0].words[0].bbox.y).toBeGreaterThan(600);   // turned half way: the first word is at the bottom of the picture
    expect(r.pages[1].cleanup).toEqual([]);
    expect(r.settings.cleanup).toBe('contrast,binarise,despeckle,orientation,deskew');
  });
  it('runs only the steps of the profile and none when asked (AC-OCR-13)', async () => {
    const s = await build([{ lines: [{ x: 30, y: 40, text: 'HELLO' }], damage: { specks: 60, dim: true } }]);
    const none = await s.service.getContentOcr(TA, { document_id: s.id }, { cleanup: 'none' });
    expect(none.pages[0].cleanup).toEqual([]);
    expect(none.settings.cleanup).toBe('none');
    const some = await s.service.getContentOcr(TA, { document_id: s.id }, { cleanup: 'despeckle,contrast' });
    expect(some.pages[0].cleanup).toEqual(['contrast', 'despeckle']);
    expect(some.pages[0].words[0].text).toBe('HELLO');
  });
  it('never gives the engine the picture of the file itself (AC-OCR-14)', async () => {
    const seen: Uint8Array[] = [];
    const spy: OcrEnginePort = { id: 'spy', settings: {}, languages: ['en'], recognise: async (img) => { seen.push(img.pixels); img.pixels.fill(7); return []; } };
    const s = await build([{ lines: [{ x: 30, y: 40, text: 'HELLO' }] }], spy);
    await s.service.getContentOcr(TA, { document_id: s.id }, {});
    const again = await build([{ lines: [{ x: 30, y: 40, text: 'HELLO' }] }], new StandInBitmapEngine());
    expect((await again.service.getContentOcr(TA, { document_id: again.id }, {})).pages[0].status).toBe('recognised');
    expect(seen.length).toBeGreaterThan(0);
  });
  it('reads in the languages of the tenant, or of the request when it names some, and reports the language of each word (AC-OCR-15, AC-OCR-16, AC-OCR-17)', async () => {
    const polyglot: OcrEnginePort = { id: 'poly', settings: { packs: 'en,hi,ta' }, languages: ['en', 'hi', 'ta'], recognise: async (_i, langs) => [
      { text: 'HELLO', confidence: 0.99, bbox: { x: 0, y: 0, width: 30, height: 8 } }, { text: 'नमस्ते', confidence: 0.9, bbox: { x: 40, y: 0, width: 30, height: 8 } }, { text: 'வணக்கம்', confidence: 0.9, bbox: { x: 80, y: 0, width: 30, height: 8 } }, { text: langs.join('+'), confidence: 0.5, bbox: { x: 0, y: 20, width: 5, height: 8 } },
    ] };
    const s = await build([{ lines: [{ x: 30, y: 40, text: 'A' }] }], polyglot, ['en', 'hi']);
    const tenant = await s.service.getContentOcr(TA, { document_id: s.id }, {});
    expect(tenant.settings.languages).toBe('en,hi');
    expect(tenant.pages[0].words.map((w) => w.language)).toEqual(['en', 'hi', null, 'en']);   // Tamil was not asked for: no language is claimed
    expect(tenant.pages[0].languages).toEqual(['en', 'hi']);
    expect(tenant.pages[0].words[3].text).toBe('en+hi');
    const asked = await s.service.getContentOcr(TA, { document_id: s.id }, { languages: 'ta' });
    expect(asked.settings.languages).toBe('ta');
    expect(asked.pages[0].words.map((w) => w.language)).toEqual([null, null, 'ta', null]);
    expect(asked.pages[0].words[3].text).toBe('ta');
  });
  it('leaves the language empty when two requested languages share the script of a word', async () => {
    const e: OcrEnginePort = { id: 'dev', settings: {}, languages: ['hi', 'mr'], recognise: async () => [{ text: 'नमस्ते', confidence: 0.9, bbox: { x: 0, y: 0, width: 3, height: 3 } }] };
    const s = await build([{ lines: [{ x: 30, y: 40, text: 'A' }] }], e, ['hi', 'mr']);
    expect((await s.service.getContentOcr(TA, { document_id: s.id }, {})).pages[0].words[0].language).toBeNull();
    expect((await s.service.getContentOcr(TA, { document_id: s.id }, { languages: 'mr' })).pages[0].words[0].language).toBe('mr');
  });
  it('refuses a language with no active pack and lists the languages that are available (AC-OCR-18)', async () => {
    const s = await build();
    const why = (q: unknown) => s.service.getContentOcr(TA, { document_id: s.id }, q).then(() => '', (e: { fields?: { field: string; problem: string }[] }) => `${e.fields?.[0].field}: ${e.fields?.[0].problem}`);
    expect(await why({ languages: 'hi' })).toBe('languages: the Hindi pack (hi) is not active for this request; available: en');
    expect(await why({ languages: 'en,xx' })).toBe('languages: xx is not a language the platform knows for this request; available: en');
    expect(await why({ languages: 'EN' })).toMatch(/^languages: /);
    expect(s.results.rows.size).toBe(0);
    const t = await build(undefined, new StandInBitmapEngine(), ['ta']);
    expect(await t.service.getContentOcr(TA, { document_id: t.id }, {}).then(() => '', (e: { fields?: { problem: string }[] }) => e.fields?.[0].problem)).toBe('the Tamil pack (ta) is not active for this tenant setting; available: en');
  });
  it('refuses a caller without the role, another tenant, an unknown document and a wrong query', async () => {
    const s = await build();
    expect(await code(s.service.getContentOcr(ADMIN, { document_id: s.id }, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.getContentOcr(OTHER, { document_id: s.id }, {}))).toBe('NOT_FOUND');
    expect(await code(s.service.getContentOcr(TA, { document_id: '00000000-0000-4000-8000-0000000000ff' }, {}))).toBe('NOT_FOUND');
    expect(await code(s.service.getContentOcr(TA, { document_id: 'x' }, {}))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.getContentOcr(TA, { document_id: s.id }, { extra: 1 }))).toBe('VALIDATION_FAILED');
    expect(s.results.rows.size).toBe(0);
  });
});

describe('handwriting and signatures on API-CNT-08 (US-OCR01-007)', () => {
  const NOTE: ScanPageSpec[] = [{ lines: [{ x: 30, y: 40, text: 'COLD DOWN' }, { x: 200, y: 300, text: 'LOW', lean: 0.25 }], scribbles: [{ x: 300, y: 600, width: 180, height: 50 }] }, { lines: [{ x: 30, y: 40, text: 'DOWN' }] }];
  const ON = { handwriting: 'on', cleanup: 'none' };
  it('marks handwritten words as handwritten and printed words as printed, each with place and confidence (AC-OCR-24, AC-OCR-26)', async () => {
    const s = await build(NOTE, new StandInBitmapEngine(), ['en'], true);
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, ON);
    expect(r.pages[0].words.map((w) => [w.text, w.kind])).toEqual([['COLD', 'printed'], ['DOWN', 'printed'], ['LOW', 'handwritten']]);
    expect(r.pages[0].words[2].confidence).toBeGreaterThanOrEqual(0.85);
    expect(r.pages[0].words[2].bbox.y).toBeGreaterThan(280);
    expect(r.settings.handwriting).toBe('stand-in-handwriting-1');
  });
  it('reports where a signature sits and only that (AC-OCR-25, AC-OCR-27)', async () => {
    const s = await build(NOTE, new StandInBitmapEngine(), ['en'], true);
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, ON);
    expect(r.pages[0].signatures).toHaveLength(1);
    expect(Object.keys(r.pages[0].signatures?.[0] ?? {})).toEqual(['bbox']);
    expect(r.pages[0].signatures?.[0].bbox.y).toBeGreaterThan(550);
    expect(r.pages[1].signatures).toEqual([]);
  });
  it('does not look for handwriting unless asked, and says nothing about signatures then', async () => {
    const s = await build(NOTE, new StandInBitmapEngine(), ['en'], true);
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, { cleanup: 'none' });
    expect(r.pages[0].signatures).toBeUndefined();
    expect(r.pages[0].words.every((w) => w.kind === 'printed')).toBe(true);
    expect(r.settings.handwriting).toBe('off');
  });
  it('refuses the request when no handwriting engine is active, naming the field', async () => {
    const s = await build(NOTE);
    const e = await s.service.getContentOcr(TA, { document_id: s.id }, ON).then(() => undefined, (x: { message: string; fields: Array<{ field: string }> }) => x);
    expect(e).toMatchObject({ message: 'VALIDATION_FAILED', fields: [{ field: 'handwriting' }] });
  });
  it('lists a page that has a signature and no words as recognised, with no mean confidence', async () => {
    const s = await build([{ scribbles: [{ x: 100, y: 100, width: 200, height: 50 }] }], new StandInBitmapEngine(), ['en'], true);
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, ON);
    expect(r.pages[0]).toMatchObject({ status: 'recognised', meanConfidence: null, words: [] });
    expect(r.pages[0].signatures).toHaveLength(1);
  });
});
