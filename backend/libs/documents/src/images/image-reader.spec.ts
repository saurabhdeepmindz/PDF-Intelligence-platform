/**
 * @file    image-reader.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the picture reader. In plain words: pictures are found with their place on the page, a JPEG comes back byte for byte, plain pictures become lossless PNGs, formats that cannot be opened are listed with the reason, and the PNG writer and the shrinking are right.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-RCH01-002
 * @ac       AC-RCH-06, AC-RCH-07, AC-RCH-08, AC-RCH-09
 * @contract API-CNT-04
 * @subtask  ST-RCH01-002-BE-02
 */


import { inflateSync } from 'zlib';
import { JPEG, buildImagePdf, pixelsOf } from '../testing/image-pdf-builder';
import { crc32 } from '../tables/zip-store';
import { MAX_IMAGES, boxOf, placements, readImages } from './image-reader';
import { encodePng, shrink } from './png';

describe('placements and places', () => {
  it('follows the matrix of the page, with saved states, and skips text that looks like operators (AC-RCH-07)', () => {
    const r = placements('q 100 0 0 50 10 20 cm /Im1 Do Q (q 1 0 0 1 5 5 cm /Imx Do Q) Tj q 2 0 0 2 0 0 cm 30 0 0 30 4 4 cm /Im2 Do Q /Im3 Do');
    expect(r.map((x) => x.name)).toEqual(['Im1', 'Im2', 'Im3']);
    expect(r[0].matrix).toEqual([100, 0, 0, 50, 10, 20]);
    expect(r[1].matrix).toEqual([60, 0, 0, 60, 8, 8]);
    expect(r[2].matrix).toEqual([1, 0, 0, 1, 0, 0]);
  });
  it('turns the matrix into a box from the top left corner, and gives none for a flat or broken matrix', () => {
    expect(boxOf([100, 0, 0, 50, 10, 20], { x0: 0, y1: 792 })).toEqual({ x: 10, y: 722, width: 100, height: 50 });
    expect(boxOf([0, 0, 0, 0, 1, 1], { x0: 0, y1: 792 })).toBeNull();
    expect(boxOf([Number.NaN, 0, 0, 1, 0, 0], { x0: 0, y1: 792 })).toBeNull();
  });
});

describe('readImages (US-RCH01-002)', () => {
  const pdf = buildImagePdf([
    { texts: [{ x: 72, y: 700, text: 'Some text' }], pics: [{ x: 72, y: 500, w: 200, h: 100, kind: 'rgb', px: [16, 8], flate: true }, { x: 300, y: 500, w: 100, h: 100, kind: 'jpeg', px: [40, 40] }] },
    { pics: [{ x: 50, y: 50, w: 80, h: 60, kind: 'gray', px: [8, 6] }, { x: 150, y: 50, w: 60, h: 60, kind: 'cmyk' }, { x: 250, y: 50, w: 60, h: 60, kind: 'fax' }, { x: 320, y: 50, w: 60, h: 60, kind: 'bits1', px: [16, 4] }] },
  ]);
  const r = readImages(pdf);
  it('finds every picture page by page in drawing order, with size, kind and place (AC-RCH-06, AC-RCH-07)', () => {
    expect(r.pageCount).toBe(2);
    expect(r.images.map((i) => [i.page, i.index, i.width, i.height])).toEqual([[1, 1, 16, 8], [1, 2, 40, 40], [2, 3, 8, 6], [2, 4, 8, 8], [2, 5, 8, 8], [2, 6, 16, 4]]);
    expect(r.images[0].bbox).toEqual({ x: 72, y: 192, width: 200, height: 100 });
    expect(r.images[0]).toMatchObject({ colorSpace: 'DeviceRGB', bits: 8, filter: 'FlateDecode' });
    expect(r.truncated).toBe(false);
  });
  it('gives a JPEG as the very bytes of the file (AC-RCH-08)', () => {
    const j = r.images[1].original;
    expect(j).toMatchObject({ format: 'jpeg', mediaType: 'image/jpeg' });
    expect(j?.bytes.equals(JPEG)).toBe(true);
    expect(j?.sha256).toMatch(/^[0-9a-f]{64}$/);
  });
  it('writes a plain picture as a lossless PNG that holds every pixel (AC-RCH-08)', () => {
    const p = r.images[0].original;
    expect(p).toMatchObject({ format: 'png', mediaType: 'image/png' });
    const png = p?.bytes as Buffer;
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(png.readUInt32BE(16)).toBe(16);
    expect(png.readUInt32BE(20)).toBe(8);
    expect(png[25]).toBe(2);
    const idat = png.indexOf('IDAT');
    const raw = inflateSync(png.subarray(idat + 4, idat + 4 + png.readUInt32BE(idat - 4)));
    const want = pixelsOf({ x: 0, y: 0, w: 1, h: 1, kind: 'rgb', px: [16, 8] });
    expect([...raw.subarray(1, 1 + 48)]).toEqual([...want.subarray(0, 48)]);
    expect(png.readUInt32BE(idat + 4 + png.readUInt32BE(idat - 4))).toBe(crc32(png.subarray(idat, idat + 4 + png.readUInt32BE(idat - 4))));
    expect(r.images[0].raw).toMatchObject({ width: 16, height: 8, channels: 3 });
  });
  it('opens a one bit picture as grey, and lists a picture that cannot be opened with the reason', () => {
    expect(r.images[5].raw).toMatchObject({ channels: 1, width: 16, height: 4 });
    expect(r.images[5].raw?.pixels[0]).toBe(0);
    expect(r.images[3]).toMatchObject({ original: null, raw: null, problem: expect.stringContaining('plain grey or colour') });
    expect(r.images[4]).toMatchObject({ original: null, problem: expect.stringContaining('CCITTFaxDecode') });
  });
  it('says nothing is there for a document without pictures, and stops at the limit', () => {
    expect(readImages(buildImagePdf([{ texts: [{ x: 72, y: 700, text: 'Only text' }] }])).images).toEqual([]);
    const many = readImages(buildImagePdf([{ pics: Array.from({ length: MAX_IMAGES + 5 }, (_, i) => ({ x: 1 + (i % 50) * 10, y: 10 + Math.floor(i / 50) * 10, w: 8, h: 8 })) }]));
    expect(many.images).toHaveLength(MAX_IMAGES);
    expect(many.truncated).toBe(true);
  });
});

describe('png writer and shrinking', () => {
  it('writes a grey PNG and shrinks by averaging, keeping the picture when it is already small', () => {
    const px = new Uint8Array(100 * 40).map((_, i) => (i % 100 < 50 ? 0 : 200));
    const small = shrink({ width: 100, height: 40, channels: 1, pixels: px }, 20);
    expect([small.width, small.height]).toEqual([20, 8]);
    expect([small.pixels[0], small.pixels[19]]).toEqual([0, 200]);
    const same = { width: 4, height: 4, channels: 1 as const, pixels: new Uint8Array(16) };
    expect(shrink(same, 20)).toBe(same);
    expect(encodePng(small.width, small.height, 1, small.pixels).readUInt32BE(16)).toBe(20);
  });
});
