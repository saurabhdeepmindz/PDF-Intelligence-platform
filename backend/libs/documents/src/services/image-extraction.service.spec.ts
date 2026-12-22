/**
 * @file    image-extraction.service.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the pictures of a document. In plain words: a real PDF gives its pictures with page, place, caption and preview; one picture is given in its original quality; wrong input is refused naming the field; another tenant finds nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-RCH01-002
 * @ac       AC-RCH-06, AC-RCH-07, AC-RCH-08, AC-RCH-09
 * @contract API-CNT-04
 * @subtask  ST-RCH01-002-BE-01
 */


import { buildImagePdf, JPEG } from '../testing/image-pdf-builder';
import type { ImagePage } from '../testing/image-pdf-builder';
import { ADMIN, OTHER, TA, buildFrom, code } from '../testing/structure-fixture';
import { StandInChartModel } from '../charts/chart-model';
import { BarcodeReadingService } from './barcode-reading.service';
import { ChartUnderstandingService } from './chart-understanding.service';
import { ImageExtractionService } from './image-extraction.service';

const PAGES: ImagePage[] = [
  { texts: [{ x: 72, y: 740, text: 'A report with pictures' }, { x: 72, y: 470, text: 'Figure 1. Sales by region' }], pics: [{ x: 72, y: 500, w: 200, h: 100, kind: 'rgb' as const, px: [200, 100] as [number, number], flate: true }, { x: 300, y: 500, w: 100, h: 100, kind: 'jpeg' as const, px: [40, 40] as [number, number] }] },
  { pics: [{ x: 50, y: 50, w: 60, h: 60, kind: 'fax' as const }] },
];
async function setup(pages = PAGES) {
  const s = await buildFrom(buildImagePdf(pages));
  return { s, svc: new ImageExtractionService(s.layout, s.docs, s.storage, new ChartUnderstandingService(new StandInChartModel()), new BarcodeReadingService()) };
}

describe('ImageExtractionService (US-RCH01-002)', () => {
  it('lists the pictures with page, place, size, caption and a small preview (AC-RCH-06, AC-RCH-07, AC-RCH-08)', async () => {
    const t = await setup();
    const r = await t.svc.getContentImages(TA, { document_id: t.s.id }, {});
    expect(r).toMatchObject({ documentId: t.s.id, note: null, truncated: false, file: null });
    expect(r.images.map((i) => [i.id, i.page, i.width, i.height, i.format, i.kind])).toEqual([['i1', 1, 200, 100, 'png', 'figure'], ['i2', 1, 40, 40, 'jpeg', 'image'], ['i3', 2, 8, 8, null, 'image']]);
    expect(r.images[0].caption?.text).toBe('Figure 1. Sales by region');
    expect(r.images[0].bbox).toMatchObject({ x: 72, y: 192, width: 200, height: 100 });
    expect(r.images[0].preview).toMatchObject({ mediaType: 'image/png', width: 96, height: 48, shrunk: true });
    expect(r.images[1].preview).toMatchObject({ mediaType: 'image/jpeg', shrunk: false });
    expect(Buffer.from(r.images[1].preview?.content ?? '', 'base64').equals(JPEG)).toBe(true);
  });
  it('marks a picture that cannot be opened for review with the reason, and still lists it (AC-RCH-06)', async () => {
    const t = await setup();
    const r = await t.svc.getContentImages(TA, { document_id: t.s.id }, {});
    expect(r.images[2]).toMatchObject({ needsReview: true, reason: expect.stringContaining('CCITTFaxDecode'), preview: null, sizeBytes: null });
    expect(r.images[0]).toMatchObject({ needsReview: false, reason: null });
  });
  it('gives one picture in its original quality, or its preview, as a file (AC-RCH-08)', async () => {
    const t = await setup();
    const jpg = await t.svc.getContentImages(TA, { document_id: t.s.id }, { image_id: 'i2', variant: 'original' });
    expect(jpg.file).toMatchObject({ imageId: 'i2', variant: 'original', fileName: 'image-i2.jpg', piece: { mediaType: 'image/jpeg', sizeBytes: JPEG.length } });
    expect(Buffer.from(jpg.file?.piece.content ?? '', 'base64').equals(JPEG)).toBe(true);
    expect(jpg.images).toHaveLength(1);
    const png = await t.svc.getContentImages(TA, { document_id: t.s.id }, { image_id: 'i1', variant: 'original' });
    expect(png.file).toMatchObject({ fileName: 'image-i1.png', piece: { mediaType: 'image/png', width: 200, height: 100, shrunk: false } });
    const prev = await t.svc.getContentImages(TA, { document_id: t.s.id }, { image_id: 'i1', variant: 'preview' });
    expect(prev.file).toMatchObject({ fileName: 'preview-i1.png', piece: { width: 96, shrunk: true } });
    expect(prev.file?.piece.width).toBeLessThan(png.file?.piece.width ?? 0);
  });
  it('limits the answer to some pages or one picture, and can leave the previews out', async () => {
    const t = await setup();
    expect((await t.svc.getContentImages(TA, { document_id: t.s.id }, { pages: '2' })).images.map((i) => i.id)).toEqual(['i3']);
    expect((await t.svc.getContentImages(TA, { document_id: t.s.id }, { previews: 'false' })).images.every((i) => i.preview === null)).toBe(true);
    expect((await t.svc.getContentImages(TA, { document_id: t.s.id }, { image_id: 'i1' })).images).toHaveLength(1);
  });
  it('says so when there is no picture, and refuses a picture that cannot be given', async () => {
    const none = await setup([{ texts: [{ x: 72, y: 700, text: 'Only text' }] }]);
    expect(await none.svc.getContentImages(TA, { document_id: none.s.id }, {})).toMatchObject({ images: [], note: 'no picture was found in the document' });
    const t = await setup();
    expect((await t.svc.getContentImages(TA, { document_id: t.s.id }, { pages: '1' })).note).toBeNull();
    const e = await t.svc.getContentImages(TA, { document_id: t.s.id }, { image_id: 'i3', variant: 'original' }).catch((x) => x) as Error & { fields: Array<{ field: string; problem: string }> };
    expect([e.message, e.fields[0].field]).toEqual(['VALIDATION_FAILED', 'variant']);
  });
  it('refuses wrong input naming the field, and an unknown picture is not found', async () => {
    const t = await setup();
    for (const q of [{ variant: 'original' }, { image_id: 'x1' }, { variant: 'huge', image_id: 'i1' }, { pages: '9' }, { pages: 'a' }, { previews: 'maybe' }, { extra: '1' }]) expect(await code(t.svc.getContentImages(TA, { document_id: t.s.id }, q))).toBe('VALIDATION_FAILED');
    expect(await code(t.svc.getContentImages(TA, { document_id: t.s.id }, { image_id: 'i9' }))).toBe('NOT_FOUND');
  });
  it('is refused for another tenant, the platform administrator and an unknown document', async () => {
    const t = await setup();
    expect(await code(t.svc.getContentImages(OTHER, { document_id: t.s.id }, {}))).toBe('NOT_FOUND');
    expect(await code(t.svc.getContentImages(ADMIN, { document_id: t.s.id }, {}))).not.toBe('OK');
    expect(await code(t.svc.getContentImages(TA, { document_id: '00000000-0000-4000-8000-0000000000ff' }, {}))).toBe('NOT_FOUND');
  });
});

describe('refusals are recorded (US-RCH01-008)', () => {
  it('writes a refusal for a wrong page range, with the code and operation and no document text (AC-SEC-RCH-04)', async () => {
    const t = await setup();
    const written: Array<Record<string, unknown>> = [];
    const svc = new ImageExtractionService(t.s.layout, t.s.docs, t.s.storage, new ChartUnderstandingService(new StandInChartModel()), new BarcodeReadingService(), { write: async (e: object) => { written.push(e as Record<string, unknown>); } });
    await expect(svc.getContentImages(TA, { document_id: t.s.id }, { pages: '9' })).rejects.toThrow('VALIDATION_FAILED');
    expect(written).toEqual([{ actorId: TA.userId, action: 'document.refused', tenantId: TA.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'content' } }]);
    await svc.getContentImages(TA, { document_id: t.s.id }, { image_id: 'i99' }).catch(() => undefined);
    expect(written.at(-1)).toMatchObject({ tenantId: TA.tenantId, result: 'refused', detail: { code: 'NOT_FOUND', operation: 'content' } });
    expect(JSON.stringify(written)).not.toContain('Fruit');
  });
});
