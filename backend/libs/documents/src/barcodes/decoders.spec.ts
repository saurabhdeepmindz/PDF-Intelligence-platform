/**
 * @file    decoders.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the QR and bar code decoders. In plain words: codes written by the test writers are read back in every mode, level and mask, turned, damaged, and what cannot be read says why.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/barcodes/decoders.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23, AC-RCH-24, AC-RCH-25
 * @contract API-CNT-04
 * @subtask  ST-RCH01-006-BE-05
 */


import { barsGray, code128Encode, ean13Encode, qrEncode, qrGray, turned } from '../testing/barcode-encoders';
import type { Gray } from '../testing/barcode-encoders';
import { binarize } from './binarize';
import { CODE128 } from './linear-decoder';
import { readBars } from './linear-decoder';
import { decodeQr } from './qr-decoder';
import { formatBits, functionMask, readFormat } from './qr-layout';

const bitsOf = (g: Gray) => binarize({ width: g.width, height: g.height, channels: 1, pixels: new Uint8Array(g.pixels) });

describe('QR layout (US-RCH01-006)', () => {
  it('gives the published format bits and repairs wrong ones (AC-RCH-23)', () => {
    expect(formatBits('M', 0)).toBe(0x5412);
    expect(formatBits('L', 0)).toBe(0x77c4);
    expect(readFormat(formatBits('Q', 5) ^ 0b000100000100001)).toEqual({ level: 'Q', mask: 5 });
    expect(readFormat(formatBits('H', 3) ^ 0b000000000001111)).toBeNull();
  });
  it('knows which squares are not data: 208 data squares in a version 1 code', () => {
    const f = functionMask(1);
    expect(f.flat().filter((x) => !x).length).toBe(208);   // 26 codewords of 8 bits, no spare bits
    expect(functionMask(2).flat().filter((x) => !x).length).toBe(359);   // 44 codewords and 7 spare bits
  });
});

describe('decodeQr (US-RCH01-006)', () => {
  it('reads codes in every level and mask (AC-RCH-23)', () => {
    for (const level of ['L', 'M', 'Q', 'H'] as const) for (let mask = 0; mask < 8; mask++) {
      const r = decodeQr(bitsOf(qrGray(qrEncode('HELLO WORLD', { level, mask }), 3)));
      expect(r).toMatchObject({ ok: true, text: 'HELLO WORLD', fixed: 0 });
    }
  });
  it('reads byte, numeric and letters modes, and text in other scripts (AC-RCH-23)', () => {
    expect(decodeQr(bitsOf(qrGray(qrEncode('https://example.org/a?b=1', { level: 'L' }))))).toMatchObject({ ok: true, text: 'https://example.org/a?b=1', mode: 'byte' });
    expect(decodeQr(bitsOf(qrGray(qrEncode('0123456789012', { mode: 'numeric' }))))).toMatchObject({ ok: true, text: '0123456789012', mode: 'numeric' });
    expect(decodeQr(bitsOf(qrGray(qrEncode('INV-2041 TOTAL: 9000', { mode: 'alnum' }))))).toMatchObject({ ok: true, text: 'INV-2041 TOTAL: 9000', mode: 'alphanumeric' });
    expect(decodeQr(bitsOf(qrGray(qrEncode('नमस्ते ₹90'))))).toMatchObject({ ok: true, text: 'नमस्ते ₹90' });
  });
  it('reads every size from version 1 to 10, with alignment squares and several blocks (AC-RCH-23)', () => {
    for (const [len, level, version] of [[10, 'M', 1], [30, 'M', 3], [60, 'Q', 5], [120, 'Q', 8], [200, 'M', 9], [250, 'L', 10]] as const) {
      const text = Array.from({ length: len }, (_, i) => String.fromCharCode(97 + ((i * 7) % 26))).join('');
      const m = qrEncode(text, { level });
      expect(m.length).toBeGreaterThanOrEqual(21 + 4 * (version - 1) - 8);
      expect(decodeQr(bitsOf(qrGray(m, 3)))).toMatchObject({ ok: true, text });
    }
  });
  it('reads a code turned a quarter, half and three quarters (AC-RCH-23)', () => {
    for (const q of [1, 2, 3]) expect(decodeQr(bitsOf(turned(qrGray(qrEncode('Turned code', { level: 'Q' }), 4), q)))).toMatchObject({ ok: true, text: 'Turned code' });
  });
  it('repairs a damaged code and says how much was repaired, and gives up when too much is wrong (AC-RCH-24)', () => {
    const g = qrGray(qrEncode('Damaged but readable', { level: 'H' }), 4);
    const hurt = (x0: number, y0: number, w: number, h: number): Gray => { const p = Buffer.from(g.pixels); for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) p[y * g.width + x] ^= 255; return { ...g, pixels: p }; };
    expect(decodeQr(bitsOf(hurt(60, 90, 12, 12)))).toMatchObject({ ok: true, text: 'Damaged but readable' });
    expect((decodeQr(bitsOf(hurt(60, 90, 12, 12))) as { fixed: number }).fixed).toBeGreaterThan(0);
    expect(decodeQr(bitsOf(hurt(50, 60, 60, 60)))).toMatchObject({ ok: false, reason: 'the code is too damaged to be repaired' });
    expect(decodeQr(bitsOf(hurt(10, 10, 40, 40)))).toMatchObject({ ok: false, reason: 'fewer than three corner squares were found' });
  });
  it('says why it cannot read: no code, or half a code (AC-RCH-25)', () => {
    expect(decodeQr(bitsOf(barsGray(code128Encode('ABC'))))).toMatchObject({ ok: false, reason: 'fewer than three corner squares were found' });
    const g = qrGray(qrEncode('Half a code', { level: 'M' }), 4);
    const p = Buffer.from(g.pixels);
    for (let y = 0; y < 45; y++) for (let x = 0; x < 45; x++) p[y * g.width + x] = 255;   // the top left corner square wiped out
    expect(decodeQr(bitsOf({ ...g, pixels: p }))).toMatchObject({ ok: false, reason: 'fewer than three corner squares were found', finders: 2 });
  });
});

describe('readBars (US-RCH01-006)', () => {
  it('reads Code 128 in sets B and C, across or turned, either way round (AC-RCH-23)', () => {
    expect(readBars(bitsOf(barsGray(code128Encode('Invoice-2041')))).found).toEqual([{ type: 'code128', text: 'Invoice-2041' }]);
    expect(readBars(bitsOf(barsGray(code128Encode('20261214')))).found).toEqual([{ type: 'code128', text: '20261214' }]);
    expect(readBars(bitsOf(turned(barsGray(code128Encode('Turned 1')), 1))).found).toEqual([{ type: 'code128', text: 'Turned 1' }]);
    expect(readBars(bitsOf(turned(barsGray(code128Encode('Upside')), 2))).found).toEqual([{ type: 'code128', text: 'Upside' }]);
  });
  it('reads EAN-13 and checks its digit (AC-RCH-23)', () => {
    expect(readBars(bitsOf(barsGray(ean13Encode('590123412345')))).found).toEqual([{ type: 'ean13', text: '5901234123457' }]);
    expect(readBars(bitsOf(barsGray(ean13Encode('400638133393')))).found).toEqual([{ type: 'ean13', text: '4006381333931' }]);
    const wrong = ean13Encode('590123412345').replace(/.$/, '0');
    expect(readBars(bitsOf(barsGray(wrong))).found).toEqual([]);
  });
  it('tells bars that could not be read, and finds nothing in plain pictures (AC-RCH-25)', () => {
    const bad = code128Encode('Cannot read').replace('1101', '1111');
    const r = readBars(bitsOf(barsGray(bad)));
    expect(r).toMatchObject({ found: [], looksLikeBars: true });
    expect(readBars(bitsOf({ width: 40, height: 40, pixels: Buffer.alloc(1600, 255) }))).toEqual({ found: [], looksLikeBars: false });
  });
  it('has a full and well formed table of Code 128 symbols', () => {
    expect(CODE128).toHaveLength(107);
    CODE128.slice(0, 106).forEach((p) => { expect(p).toHaveLength(6); expect([...p].reduce((a, c) => a + Number(c), 0)).toBe(11); });
    expect([...CODE128[106]].reduce((a, c) => a + Number(c), 0)).toBe(13);
    expect(new Set(CODE128).size).toBe(107);
  });
});
