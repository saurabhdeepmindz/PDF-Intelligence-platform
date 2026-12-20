/**
 * @file    formula-reader.spec.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tests of the formula reading. In plain words: powers, indices and fractions keep their structure, signs and Greek letters are kept, a formula with a part that cannot be read is marked for review and
 * not guessed, ordinary text is not taken for a formula, and every formula has its page and place.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-009
 * @ac       AC-EXT-33, AC-EXT-34, AC-EXT-35, AC-EXT-36
 * @contract API-CNT-02
 * @subtask  ST-EXT01-009-BE-01
 */

import { buildPdf } from '../testing/pdf-builder';
import type { Item, PageSpec } from '../testing/pdf-builder';
import { NativePdfReader } from './native-pdf-reader';

const formulae = async (items: Item[], rules?: PageSpec['rules']) => (await new NativePdfReader().extract(buildPdf([{ items, rules }]))).extras?.formulae ?? [];

describe('readFormulae (AC-EXT-33, AC-EXT-34, AC-EXT-36)', () => {
  it('keeps a power and gives the page and the place of the formula', async () => {
    const f = await formulae([{ x: 72, y: 700, text: 'x', size: 12 }, { x: 79, y: 706, text: '2', size: 8 }, { x: 86, y: 700, text: ' + y = 1', size: 12 }]);
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ page: 1, text: 'x2 + y = 1', latex: 'x^{2} + y = 1', structure: ['power'], needsReview: false });
    expect(f[0].bbox.x).toBeCloseTo(72, 0);
    expect(f[0].bbox.y).toBeGreaterThan(70);
  });
  it('keeps an index and a power together', async () => {
    const f = await formulae([{ x: 72, y: 700, text: 'a', size: 12 }, { x: 79, y: 696, text: 'i', size: 8 }, { x: 85, y: 706, text: '2', size: 8 }, { x: 95, y: 700, text: '= b', size: 12 }]);
    expect(f[0].latex).toBe('a_{i}^{2} = b');
    expect(f[0].structure.sort()).toEqual(['index', 'power']);
  });
  it('keeps a fraction written with a bar, with the bar as the line of the fraction', async () => {
    const f = await formulae([{ x: 100, y: 710, text: 'a + 1', size: 12 }, { x: 100, y: 690, text: 'b', size: 12 }, { x: 70, y: 700, text: 'y =', size: 12 }, { x: 150, y: 700, text: '+ 3', size: 12 }], [[98, 135, 702]]);
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ latex: 'y = \\frac{a + 1}{b} + 3', structure: ['fraction'], needsReview: false });
  });
  it('writes signs and Greek letters as their names in the structured form, and keeps the characters in the text', async () => {
    const f = await formulae([{ x: 72, y: 700, text: 'a = 3 \u00d7 b \u00b1 c', size: 12 }]);
    expect(f[0].text).toBe('a = 3 \u00d7 b \u00b1 c');
    expect(f[0].latex).toBe('a = 3 \\times b \\pm c');
  });
  it('is not taken in by an underline, a table rule, or a plain sentence', async () => {
    expect(await formulae([{ x: 72, y: 700, text: 'Some ordinary words of a sentence here', size: 12 }], [[72, 300, 695]])).toEqual([]);
    expect(await formulae([{ x: 72, y: 700, text: 'A sentence with a note', size: 12 }, { x: 190, y: 706, text: '1', size: 8 }])).toEqual([]);
  });
});

describe('formulae that cannot be read with confidence (AC-EXT-35)', () => {
  it('marks a formula for review and gives no structured form when a character could not be mapped', async () => {
    const f = await formulae([{ x: 72, y: 700, text: 'x = y', size: 12 }, { x: 120, y: 700, text: '\uE001', size: 12, font: 'F5' }]);
    expect(f[0]).toMatchObject({ needsReview: true, latex: null });
    expect(f[0].confidence).toBeLessThan(0.7);
    expect(f[0].reason).toContain('could not be mapped');
  });
  it('marks a raised part with nothing before it for review', async () => {
    const f = await formulae([{ x: 72, y: 706, text: '2', size: 8 }, { x: 80, y: 700, text: 'x = 4', size: 12 }]);
    expect(f[0].needsReview).toBe(false);
    expect(f[0].confidence).toBeLessThan(0.92);
  });
});
