/**
 * @file    header-footer-noise-removal.policy.spec.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tests of noise detection. In plain words: running headers and footers, page numbers and watermarks are found; a text in the strip that appears once is kept; the reader gives turned text its own block with its angle.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-004
 * @ac       AC-EXT-14, AC-EXT-15, AC-EXT-16, AC-EXT-17
 * @contract API-CNT-01
 * @subtask  ST-EXT01-004-BE-02
 */


import { FontStyleSignalsRules } from '../services/font-style-signals.rules';
import { buildPdf } from '../testing/pdf-builder';
import type { PageSpec } from '../testing/pdf-builder';
import { noiseOf } from './header-footer-noise-removal.policy';
import { NativePdfReader } from './native-pdf-reader';

const rules = new FontStyleSignalsRules();
const read = async (pages: PageSpec[]) => (await new NativePdfReader().extract(buildPdf(pages))).pages.map((p) => rules.withCues(p));
const body = (n: number) => ({ x: 72, y: 600 - 20 * n, text: `Ordinary body words number ${n} of the text.`, size: 11 });
const page = (n: number, extra: PageSpec['items'] = []): PageSpec => ({ items: [{ x: 72, y: 780, text: 'Annual Report', size: 9 }, body(0), body(1), ...extra, { x: 72, y: 30, text: 'Confidential - draft', size: 9 }, { x: 300, y: 20, text: `Page ${n}`, size: 9 }] });
const kinds = (pages: Awaited<ReturnType<typeof read>>) => {
  const noise = noiseOf(pages);
  return pages.map((p) => Object.fromEntries(p.blocks.filter((b) => noise.has(b)).map((b) => [b.text, noise.get(b)])));
};

describe('noiseOf', () => {
  it('finds running headers and footers and page numbers that repeat on the pages (AC-EXT-14)', async () => {
    expect(kinds(await read([page(1), page(2), page(3)]))).toEqual([1, 2, 3].map((n) => ({ 'Annual Report': 'header', 'Confidential - draft': 'footer', [`Page ${n}`]: 'page_number' })));
  });
  it('keeps a text in the strip that does not repeat, because it may be a real title', async () => {
    const [p1] = kinds(await read([{ items: [{ x: 72, y: 780, text: 'A real title in the strip', size: 9 }, body(0), body(1)] }, { items: [body(0), body(1)] }]));
    expect(p1).toEqual({});
  });
  it('finds turned text as a watermark, even when it stands on the line of other text', async () => {
    const pages = await read([{ items: [body(0), { x: 150, y: 400, text: 'DRAFT', size: 60, angle: 45, color: [0.8, 0.8, 0.8] }, body(1)] }]);
    expect(pages[0].blocks.map((b) => b.text)).toEqual([body(0).text, body(1).text, 'DRAFT']);
    expect(pages[0].blocks.find((b) => b.text === 'DRAFT')?.angle).toBe(45);
    expect(kinds(pages)).toEqual([{ DRAFT: 'watermark' }]);
  });
  it('finds large light text that repeats on the pages as a watermark, and leaves large dark text alone', async () => {
    const mark = (color: [number, number, number]) => ({ x: 100, y: 400, text: 'SAMPLE', size: 48, color });
    expect(kinds(await read([{ items: [body(0), body(1), mark([0.85, 0.85, 0.85])] }, { items: [body(0), body(1), mark([0.85, 0.85, 0.85])] }]))).toEqual([{ SAMPLE: 'watermark' }, { SAMPLE: 'watermark' }]);
    expect(kinds(await read([{ items: [body(0), body(1), mark([0, 0, 0])] }, { items: [body(0), body(1), mark([0, 0, 0])] }]))).toEqual([{}, {}]);
  });
});
