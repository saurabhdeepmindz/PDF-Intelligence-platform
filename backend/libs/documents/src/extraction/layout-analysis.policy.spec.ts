/**
 * @file    layout-analysis.policy.spec.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tests of layout analysis. In plain words: titles, headings, paragraphs, lists, headers, footers, footnotes and captions are told apart with a confidence, columns are read column by column under a heading that spans them, and the styles of a document are listed.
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


import { FontStyleSignalsRules } from '../services/font-style-signals.rules';
import { buildPdf } from '../testing/pdf-builder';
import type { PageSpec } from '../testing/pdf-builder';
import { layoutOf, stylesOf } from './layout-analysis.policy';
import { NativePdfReader } from './native-pdf-reader';
import { readingOrder } from './reading-order';

const rules = new FontStyleSignalsRules();
async function lay(pages: PageSpec[]) {
  const cued = (await new NativePdfReader().extract(buildPdf(pages))).pages.map((p) => rules.withCues(p));
  return { cued, laid: layoutOf(cued) };
}
const body = (n: number) => ({ x: 72, y: 620 - 20 * n, text: `Ordinary body words number ${n} of the text.`, size: 11 });
const page1: PageSpec = { items: [
  { x: 72, y: 780, text: 'Annual Report', size: 9 }, { x: 72, y: 700, text: 'Quarterly Review of Operations', size: 28, font: 'F2' }, { x: 72, y: 650, text: '1. Introduction', size: 16, font: 'F2' },
  body(0), body(1), body(2), { x: 72, y: 540, text: '- First point of the list', size: 11 }, { x: 72, y: 510, text: 'Figure 1: A chart of results', size: 10 },
  { x: 72, y: 150, text: '1 A note about the text above', size: 8 }, { x: 300, y: 30, text: 'Page 1', size: 9 }] };
const page2: PageSpec = { items: [{ x: 72, y: 780, text: 'Annual Report', size: 9 }, body(0), body(1), { x: 300, y: 30, text: 'Page 2', size: 9 }] };
const typeOf = (laid: Awaited<ReturnType<typeof lay>>['laid'], text: string, page = 0) => laid[page].blocks.find((b) => b.text === text);

describe('layoutOf', () => {
  it('tells the eight kinds of block apart, each with a confidence (AC-EXT-06, AC-EXT-08)', async () => {
    const { laid } = await lay([page1, page2]);
    const kinds = Object.fromEntries(laid[0].blocks.map((b) => [b.text, [b.type, b.confidence]]));
    expect(kinds['Annual Report'][0]).toBe('header');
    expect(kinds['Quarterly Review of Operations'][0]).toBe('title');
    expect(kinds['1. Introduction'][0]).toBe('heading');
    expect(kinds['Ordinary body words number 0 of the text.']).toEqual(['paragraph', 0.9]);
    expect(kinds['- First point of the list'][0]).toBe('list');
    expect(kinds['Figure 1: A chart of results'][0]).toBe('caption');
    expect(kinds['1 A note about the text above'][0]).toBe('footnote');
    expect(kinds['Page 1'][0]).toBe('footer');
    expect((kinds['Annual Report'][1] as number)).toBeGreaterThanOrEqual(0.9);
    for (const b of laid[0].blocks) { expect(b.confidence).toBeGreaterThan(0); expect(b.confidence).toBeLessThanOrEqual(1); }
  });
  it('puts headers first and footers last, and numbers the blocks in reading order', async () => {
    const { laid } = await lay([page1, page2]);
    expect(laid[0].blocks[0].text).toBe('Annual Report');
    expect(laid[0].blocks.at(-1)?.text).toBe('Page 1');
    expect(laid[0].blocks.map((b) => b.id)).toEqual(laid[0].blocks.map((_, i) => `p1-b${i + 1}`));
    expect(laid[1].blocks.map((b) => b.type)).toEqual(['header', 'paragraph', 'paragraph', 'footer']);
  });
  it('marks a block of doubtful type for review (a single page cannot show that a running line repeats)', async () => {
    const { laid } = await lay([{ items: [{ x: 72, y: 780, text: 'Maybe a header', size: 9 }, body(0), body(1)] }]);
    expect(typeOf(laid, 'Maybe a header')).toMatchObject({ type: 'header', confidence: 0.6, review: true });
    expect(typeOf(laid, 'Ordinary body words number 0 of the text.')?.review).toBe(false);
  });
  it('treats a bold short line as a heading and a long bold passage as a paragraph', async () => {
    const { laid } = await lay([{ items: [{ x: 72, y: 700, text: 'Short bold line', size: 11, font: 'F2' }, { x: 72, y: 660, text: 'A very long bold passage that goes on and on, with commas, and more words than any heading would ever carry in one line of text.', size: 11, font: 'F2' }, body(0), body(1), body(2)] }]);
    expect(typeOf(laid, 'Short bold line')?.type).toBe('heading');
    expect(laid[0].blocks.find((b) => b.text.startsWith('A very long'))?.type).toBe('paragraph');
  });
  it('lists the looks used in the document, the most used first', async () => {
    const { cued } = await lay([page1, page2]);
    const styles = stylesOf(cued);
    expect(styles[0]).toMatchObject({ typeface: 'Helvetica', size: 11, bold: false, characters: expect.any(Number) });
    expect(styles.some((s) => s.size === 28 && s.bold)).toBe(true);
    expect(stylesOf(cued, 2)).toHaveLength(2);
  });
});

describe('readingOrder (AC-EXT-07)', () => {
  const two: PageSpec = { items: [
    { x: 72, y: 760, text: 'A heading that runs across both of the columns of this page and a bit more', size: 14, font: 'F2' },
    ...[0, 1, 2, 3].flatMap((i) => [{ x: 72, y: 700 - 20 * i, text: `Left ${i}` }, { x: 330, y: 700 - 20 * i, text: `Right ${i}` }])] };
  it('reads the left column first, then the right, under a heading that spans both', async () => {
    const { laid } = await lay([two]);
    expect(laid[0].columns).toBe(2);
    expect(laid[0].blocks.map((b) => b.text)).toEqual(['A heading that runs across both of the columns of this page and a bit more', 'Left 0', 'Left 1', 'Left 2', 'Left 3', 'Right 0', 'Right 1', 'Right 2', 'Right 3']);
    expect(laid[0].blocks.map((b) => b.column)).toEqual([0, 1, 1, 1, 1, 2, 2, 2, 2]);
  });
  it('keeps a single column as one column and does not mistake a few short lines for columns', () => {
    const box = (x: number, y: number, w = 100) => ({ bbox: { x, y, width: w, height: 10 } });
    expect(readingOrder([box(72, 10, 400), box(72, 30, 400), box(72, 50, 50)]).columns).toBe(1);
    expect(readingOrder([box(72, 10), box(300, 10)]).columns).toBe(1);
    const three = readingOrder([...[0, 1, 2].flatMap((i) => [box(50, 10 + 20 * i, 80), box(250, 10 + 20 * i, 80), box(450, 10 + 20 * i, 80)])]);
    expect(three.columns).toBe(3);
    expect(three.ordered.map((o) => o.column)).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3]);
  });
});
