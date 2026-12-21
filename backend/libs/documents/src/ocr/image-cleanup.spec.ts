/**
 * @file    image-cleanup.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of clean-up. In plain words: a tilted, turned, speckled or dim page is put right on a copy, the steps that changed the page are recorded, the words are mapped back to the place they have on the original picture, and the original is never changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-004
 * @ac       AC-OCR-10, AC-OCR-11, AC-OCR-12, AC-OCR-13, AC-OCR-14, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-004-BE-02
 */


import { damage, drawLines } from '../testing/scan-builder';
import type { Damage } from '../testing/scan-builder';
import { StandInBitmapEngine } from './bitmap-engine';
import { cleanup, mapWords, profileOf, STEPS } from './image-cleanup';
import { binarise, despeckle, rotate, skewOf, stretch, turn } from './image-ops';
import type { GrayImage } from './ocr-model';

const engine = new StandInBitmapEngine();
const LINES = [{ x: 30, y: 40, text: 'HELLO WORLD' }, { x: 30, y: 120, text: 'INVOICE 2022' }];
const picture = (d: Damage = {}): GrayImage => {
  const px = damage(drawLines(600, 800, LINES), 600, 800, d);
  return d.turns && d.turns % 2 ? { width: 800, height: 600, pixels: new Uint8Array(px) } : { width: 600, height: 800, pixels: new Uint8Array(px) };
};
const read = async (img: GrayImage, steps = STEPS as readonly (typeof STEPS)[number][]) => { const c = await cleanup(img, steps, engine); return { c, words: mapWords(await engine.recognise(c.image), c) }; };

describe('image operations (AC-OCR-10, AC-OCR-11)', () => {
  it('removes specks but not letters, on a copy', () => {
    const img = picture({ specks: 60 });
    const before = img.pixels.slice();
    const { image, changed } = despeckle(img);
    expect(changed).toBeGreaterThan(30);
    expect(Buffer.compare(Buffer.from(img.pixels), Buffer.from(before))).toBe(0);
    expect(image.pixels.filter((v) => v < 128).length).toBeGreaterThanOrEqual(picture().pixels.filter((v) => v < 128).length);
    expect(despeckle(picture()).changed).toBe(0);
  });
  it('measures the tilt of a page and finds none on a straight one', () => {
    expect(skewOf(picture())).toBe(0);
    expect(Math.abs(skewOf(picture({ tilt: 2 })) + 2)).toBeLessThan(0.3);
    expect(Math.abs(skewOf(picture({ tilt: -3 })) - 3)).toBeLessThan(0.3);
  });
  it('stretches a dim page and makes it black and white, and leaves a page that is already so', () => {
    const dim = picture({ dim: true });
    expect(new Set(dim.pixels)).toEqual(new Set([70, 190]));
    expect(new Set(stretch(dim)?.pixels)).toEqual(new Set([0, 255]));
    expect(new Set(binarise(dim)?.pixels)).toEqual(new Set([0, 255]));
    expect(stretch(picture())).toBeNull();
    expect(binarise(picture())).toBeNull();
  });
  it('turns and rotates without keeping the old picture', () => {
    const img = picture();
    expect(turn(turn(img, 1), 3).pixels).toEqual(img.pixels);
    expect(turn(img, 2).pixels).not.toBe(img.pixels);
    expect(rotate(rotate(img, 1), 0).pixels.length).toBe(img.pixels.length);
  });
});

describe('profileOf', () => {
  it('is every step by default, none, or the named steps in their order', () => {
    expect(profileOf({})).toEqual([...STEPS]);
    expect(profileOf({ cleanup: 'default' })).toEqual([...STEPS]);
    expect(profileOf({ cleanup: 'none' })).toEqual([]);
    expect(profileOf({ cleanup: 'deskew,binarise' })).toEqual(['binarise', 'deskew']);
  });
});

describe('cleanup (AC-OCR-10, AC-OCR-11, AC-OCR-12, AC-OCR-13, AC-OCR-14)', () => {
  it('straightens a tilted page so that it can be read, and records the step (AC-OCR-10)', async () => {
    const img = picture({ tilt: 2 });
    const without = await read(img, []);
    expect(without.words.map((w) => w.text).join(' ')).not.toBe('HELLO WORLD INVOICE 2022');
    const { c, words } = await read(img, ['deskew']);
    expect(c.applied).toEqual(['deskew']);
    expect(words.map((w) => w.text).join(' ')).toBe('HELLO WORLD INVOICE 2022');
    expect(Math.min(...words.map((w) => w.confidence))).toBeGreaterThan(0.8);
  });
  it('puts a page that was scanned upside down or on its side upright, and maps the words back to the original picture (AC-OCR-10)', async () => {
    for (const turns of [1, 2, 3]) {
      const img = picture({ turns });
      const { c, words } = await read(img, ['orientation']);
      expect(c.applied).toEqual(['orientation']);
      expect(words.map((w) => w.text).join(' ')).toBe('HELLO WORLD INVOICE 2022');
      // the first word lies where the text is on the turned picture: inside it, and not at the corner it has on the upright page
      const first = words[0].bbox;
      expect(first.x).toBeGreaterThanOrEqual(0);
      expect(first.x + first.width).toBeLessThanOrEqual(img.width + 1);
      expect(first.y + first.height).toBeLessThanOrEqual(img.height + 1);
    }
    const flipped = picture({ turns: 2 });
    const { words } = await read(flipped, ['orientation']);
    const hello = words[0].bbox;
    expect(Math.abs(hello.x + hello.width - (600 - 33))).toBeLessThan(8);   // 180 degrees: the first word is at the right and the bottom
    expect(hello.y).toBeGreaterThan(700);
  });
  it('removes speckle (AC-OCR-11)', async () => {
    const { c, words } = await read(picture({ specks: 80 }), ['despeckle']);
    expect(c.applied).toEqual(['despeckle']);
    expect(words.map((w) => w.text).join(' ')).toBe('HELLO WORLD INVOICE 2022');
  });
  it('corrects the contrast and makes the page black and white (AC-OCR-12)', async () => {
    const { c, words } = await read(picture({ dim: true }), ['contrast', 'binarise']);
    expect(c.applied).toEqual(['contrast']);   // after stretching, the page is already black and white
    expect(words.map((w) => w.text).join(' ')).toBe('HELLO WORLD INVOICE 2022');
    expect((await read(picture({ dim: true }), ['binarise'])).c.applied).toEqual(['binarise']);
  });
  it('runs only the steps of the profile (AC-OCR-13)', async () => {
    const img = picture({ specks: 80, dim: true });
    expect((await read(img, [])).c.applied).toEqual([]);
    expect((await read(img, ['despeckle'])).c.applied).toEqual(['despeckle']);
    expect((await read(img, [...STEPS])).c.applied).toEqual(['contrast', 'despeckle']);
  });
  it('records no step for a clean page and never changes the picture it was given (AC-OCR-14)', async () => {
    const img = picture();
    const before = Buffer.from(img.pixels);
    const { c } = await read(img);
    expect(c.applied).toEqual([]);
    const messy = picture({ tilt: 2, specks: 50, dim: true });
    const kept = Buffer.from(messy.pixels);
    const done = await read(messy);
    expect(done.c.applied.length).toBeGreaterThan(1);
    expect(Buffer.compare(Buffer.from(img.pixels), before)).toBe(0);
    expect(Buffer.compare(Buffer.from(messy.pixels), kept)).toBe(0);
    expect(done.c.image.pixels).not.toBe(messy.pixels);
  });
});
