/**
 * @file    barcode-reading.service.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the bar code and QR code reading. In plain words: codes placed as pictures and codes drawn on the page are found in a real PDF with type, text, page and place; unreadable codes are listed with a reason; wrong input and other callers are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23, AC-RCH-24, AC-RCH-25
 * @subtask  ST-RCH01-006-BE-05
 */


import { StandInChartModel } from '../charts/chart-model';
import { barsGray, barsOps, code128Encode, ean13Encode, qrEncode, qrGray, qrOps } from '../testing/barcode-encoders';
import type { Gray } from '../testing/barcode-encoders';
import { buildImagePdf } from '../testing/image-pdf-builder';
import type { ImagePage } from '../testing/image-pdf-builder';
import { ADMIN, OTHER, TA, buildFrom, code } from '../testing/structure-fixture';
import { BarcodeReadingService } from './barcode-reading.service';
import { ChartUnderstandingService } from './chart-understanding.service';
import { ImageExtractionService } from './image-extraction.service';

const pic = (g: Gray, x: number, y: number, w: number, h: number) => ({ x, y, w, h, kind: 'gray' as const, px: [g.width, g.height] as [number, number], pixels: g.pixels });
const QR = qrGray(qrEncode('https://example.org/invoice/2041', { level: 'M' }), 4);
const BARS = barsGray(code128Encode('INV-2041'), 3);
const damaged = (() => { const g = qrGray(qrEncode('Spoiled', { level: 'H' }), 4); const p = Buffer.from(g.pixels); for (let y = 50; y < 70; y++) for (let x = 50; x < 70; x++) p[y * g.width + x] ^= 255; return { ...g, pixels: p }; })();
const PAGES: ImagePage[] = [
  { texts: [{ x: 72, y: 740, text: 'Invoice' }], pics: [pic(QR, 72, 500, 150, 150), pic(BARS, 300, 600, 200, 50)] },
  { texts: [{ x: 72, y: 740, text: 'Drawn codes' }], ops: [...qrOps(qrEncode('Drawn QR 77'), 72, 700, 2), ...barsOps(ean13Encode('590123412345'), 72, 500, 1, 40)] },
  { pics: [pic(damaged, 72, 600, 120, 120), pic(barsGray(code128Encode('Cannot read').replace('1101', '1111'), 3), 300, 600, 200, 50)] },
];
async function setup(pages = PAGES) {
  const s = await buildFrom(buildImagePdf(pages));
  return { s, svc: new ImageExtractionService(s.layout, s.docs, s.storage, new ChartUnderstandingService(new StandInChartModel()), new BarcodeReadingService()) };
}
const ask = (x: Awaited<ReturnType<typeof setup>>, q: Record<string, string> = {}) => x.svc.getContentImages(TA, { document_id: x.s.id }, { barcodes: 'true', ...q });

describe('BarcodeReadingService (US-RCH01-006)', () => {
  it('reads codes placed as pictures and codes drawn on the page, with type, text, page and place (AC-RCH-23)', async () => {
    const r = await ask(await setup());
    expect(r.barcodes.filter((b) => b.decoded).map((b) => [b.id, b.type, b.text, b.page, b.source, b.imageId])).toEqual([
      ['b1', 'qr', 'https://example.org/invoice/2041', 1, 'image', 'i1'], ['b2', 'code128', 'INV-2041', 1, 'image', 'i2'],
      ['b3', 'qr', 'Drawn QR 77', 2, 'vector', null], ['b4', 'ean13', '5901234123457', 2, 'vector', null], ['b5', 'qr', 'Spoiled', 3, 'image', 'i3']]);
    expect(r.barcodes[0].bbox).toMatchObject({ x: 72, y: 142, width: 150, height: 150 });
    expect(r.barcodes[2].bbox?.x).toBeCloseTo(72, 0);
    expect(r.barcodeNote).toBeNull();
  });
  it('lists a code that was found but cannot be read, with the reason, and says how much of a code was repaired (AC-RCH-24, AC-RCH-25)', async () => {
    const r = await ask(await setup(), { pages: '3' });
    expect(r.barcodes.map((b) => [b.type, b.decoded, b.text, b.page])).toEqual([['qr', true, 'Spoiled', 3], ['linear', false, null, 3]]);
    expect(r.barcodes[0].repaired).toBeGreaterThan(0);
    expect(r.barcodes[1].reason).toMatch(/could not be read/);
  });
  it('gives codes only when asked, narrows by pages, and says so when there is none (AC-RCH-23)', async () => {
    const x = await setup();
    expect((await x.svc.getContentImages(TA, { document_id: x.s.id }, {})).barcodes).toEqual([]);
    expect((await ask(x, { pages: '2' })).barcodes.map((b) => b.id)).toEqual(['b1', 'b2']);
    const plain = await setup([{ texts: [{ x: 72, y: 700, text: 'No codes' }] }, { pics: [{ x: 50, y: 50, w: 60, h: 60, kind: 'jpeg', px: [40, 40] }] }]);
    expect((await ask(plain)).barcodeNote).toBe('no bar code or QR code was found; 1 picture could not be opened and was not searched');
  });
  it('does not take an ordinary picture for a code', async () => {
    let seed = 12345;
    const noise = Buffer.from(Array.from({ length: 120 * 120 }, () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % 256; }));
    const x = await setup([{ pics: [{ x: 50, y: 50, w: 100, h: 100, kind: 'gray', px: [120, 120], pixels: noise }] }]);
    expect((await ask(x)).barcodes).toEqual([]);
  });
  it('refuses wrong input and other callers like the pictures route does', async () => {
    const x = await setup();
    expect(await code(ask(x, { barcodes: 'yes' }))).toBe('VALIDATION_FAILED');
    expect(await code(x.svc.getContentImages(OTHER, { document_id: x.s.id }, { barcodes: 'true' }))).toBe('NOT_FOUND');
    expect(await code(x.svc.getContentImages(ADMIN, { document_id: x.s.id }, { barcodes: 'true' }))).not.toBe('OK');
  });
});
