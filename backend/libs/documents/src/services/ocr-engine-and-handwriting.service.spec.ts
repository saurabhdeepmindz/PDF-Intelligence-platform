/**
 * @file    ocr-engine-and-handwriting.service.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the text-recognition route. In plain words: scanned pages give words with place and confidence; pages with text are left alone; a page that cannot be read is reported with a reason and the others are still read; the result is kept per version with its engine and settings; another tenant gets nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-007, US-OCR01-008
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-008-BE-02
 */


import { StandInBitmapEngine } from '../ocr/bitmap-engine';
import type { OcrEngineChooser, OcrEnginePort } from '../ocr/ocr-model';
import { SCANS, TA, build } from '../testing/ocr-fixture';
import type { ScanPageSpec } from '../testing/scan-builder';
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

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

describe('the engine of a request on API-CNT-08 (US-OCR01-008)', () => {
  const named = (id: string): OcrEnginePort => { const e = new StandInBitmapEngine(); return { id, settings: { named: id }, languages: e.languages, recognise: (i, l) => e.recognise(i, l) }; };
  const chooser: OcrEngineChooser = { choose: async (_t, want) => { if (want === 'cloud-engine') throw new Error('the engine cloud-engine sends pages outside the platform and the tenant has not allowed that; available: engine-a'); return named(want && want !== 'default' ? want : 'engine-a'); } };
  it('records on every page, and on the result, the engine that read it (AC-OCR-29)', async () => {
    const s = await build(SCANS, new StandInBitmapEngine(), ['en'], false, chooser);
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, {});
    expect(r.engine).toBe('engine-a');
    expect(r.pages.filter((p) => p.status === 'recognised').map((p) => p.engine)).toEqual(['engine-a', 'engine-a']);
    expect(r.pages[0].settings).toMatchObject({ named: 'engine-a' });
  });
  it('reads again with another engine and keeps the new result with its engine', async () => {
    const s = await build(SCANS, new StandInBitmapEngine(), ['en'], false, chooser);
    await s.service.getContentOcr(TA, { document_id: s.id }, {});
    const r = await s.service.getContentOcr(TA, { document_id: s.id }, { engine: 'engine-b' });
    expect(r.engine).toBe('engine-b');
    expect(s.results.rows.size).toBe(1);
    expect(s.written.filter((e) => e.action === 'document.ocr_recognised').map((e) => (e.detail as { engine: string }).engine)).toEqual(['engine-a', 'engine-b']);
  });
  it('refuses an engine that cannot be used, naming the field and the reason, and reads nothing', async () => {
    const s = await build(SCANS, new StandInBitmapEngine(), ['en'], false, chooser);
    const e = await s.service.getContentOcr(TA, { document_id: s.id }, { engine: 'cloud-engine' }).then(() => undefined, (x: { message: string; fields: Array<{ field: string; problem: string }> }) => x);
    expect(e).toMatchObject({ message: 'VALIDATION_FAILED', fields: [{ field: 'engine' }] });
    expect(e?.fields[0].problem).toMatch(/has not allowed that/);
    expect(s.results.rows.size).toBe(0);
  });
  it('without the engine rules wired, accepts only default or the built-in engine', async () => {
    const s = await build();
    expect((await s.service.getContentOcr(TA, { document_id: s.id }, { engine: 'default' })).engine).toBe('stand-in-bitmap-1');
    expect(await code(s.service.getContentOcr(TA, { document_id: s.id }, { engine: 'other' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.getContentOcr(TA, { document_id: s.id }, { engine: 'BAD CODE' }))).toBe('VALIDATION_FAILED');
  });
});
