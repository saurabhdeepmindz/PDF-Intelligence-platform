/**
 * @file    link-reader.spec.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tests of the link reading. In plain words: external addresses are listed with their scheme and never opened, links to a page of the file name the page, the text under each link and its place are given, and a footnote anchor is joined to its note.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-006
 * @ac       AC-EXT-22, AC-EXT-23, AC-EXT-24, AC-EXT-25
 * @contract API-CNT-02
 * @subtask  ST-EXT01-006-BE-02
 */


import { buildPdf } from '../testing/pdf-builder';
import type { BuildOptions, PageSpec } from '../testing/pdf-builder';
import { NativePdfReader } from './native-pdf-reader';

const pages: PageSpec[] = [
  { items: [{ x: 72, y: 700, text: 'Visit our site today', size: 11 }, { x: 72, y: 660, text: 'See chapter two', size: 11 }, { x: 72, y: 620, text: 'Mail us', size: 11 }] },
  { items: [{ x: 72, y: 700, text: 'Chapter two', size: 11 }] },
];
const links = async (o: BuildOptions) => (await new NativePdfReader().extract(buildPdf(pages, o))).extras?.links ?? [];

describe('readLinks (AC-EXT-22, AC-EXT-24, AC-EXT-25)', () => {
  it('lists an external address with its scheme, the text under the link, its page and its place, and never opens it', async () => {
    const r = await links({ links: [{ page: 1, rect: [72, 696, 160, 710], uri: 'https://example.org/a?b=1' }] });
    expect(r).toEqual([{ kind: 'external', page: 1, text: 'Visit our site today', target: 'https://example.org/a?b=1', scheme: 'https', bbox: { x: 72, y: 82, width: 88, height: 14 } }]);
  });
  it('names the scheme of mail and script addresses so that a caller can refuse them, and keeps a relative address as it is', async () => {
    const r = await links({ links: [{ page: 1, rect: [72, 616, 120, 630], uri: 'mailto:someone@example.org' }, { page: 1, rect: [72, 596, 120, 610], uri: 'javascript:alert(1)' }, { page: 1, rect: [72, 576, 120, 590], uri: 'docs/next.pdf' }] });
    expect(r.map((l) => [l.scheme, l.target])).toEqual([['mailto', 'mailto:someone@example.org'], ['javascript', 'javascript:alert(1)'], ['none', 'docs/next.pdf']]);
  });
  it('lists a link to a page of the same file with the page it leads to (AC-EXT-23)', async () => {
    const r = await links({ links: [{ page: 1, rect: [72, 656, 150, 670], toPage: 2 }] });
    expect(r).toEqual([expect.objectContaining({ kind: 'internal', page: 1, text: 'See chapter two', target: null, targetPage: 2 })]);
  });
  it('lists nothing for a file with no links and skips a link area it cannot place', async () => {
    expect(await links({})).toEqual([]);
    expect(await links({ links: [{ page: 1, rect: [Number.NaN, 0, 1, 1], uri: 'https://example.org' }] })).toEqual([]);
  });
});

describe('footnoteLinks (AC-EXT-23)', () => {
  const doc: PageSpec = { items: [
    { x: 72, y: 700, text: 'A sentence with a note', size: 11 }, { x: 72 + 22 * 5.5, y: 704, text: '1', size: 7 }, { x: 72, y: 680, text: 'Another line of ordinary words here', size: 11 },
    { x: 72, y: 120, text: '1 The text of the first note', size: 8 }, { x: 72, y: 100, text: '2 A note with no anchor', size: 8 }] };
  it('joins a small raised mark that follows a word to the note that starts with the same mark', async () => {
    const r = (await new NativePdfReader().extract(buildPdf([doc]))).extras?.links ?? [];
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ kind: 'footnote', page: 1, text: '1', target: 'The text of the first note', targetPage: 1 });
    expect(r[0].bbox.x).toBeCloseTo(193, 0);
  });
  it('lists an anchor whose note is missing with no target', async () => {
    const r = (await new NativePdfReader().extract(buildPdf([{ items: doc.items.slice(0, 3) }]))).extras?.links ?? [];
    expect(r).toEqual([expect.objectContaining({ kind: 'footnote', text: '1', target: null })]);
  });
  it('does not take a number in ordinary size, or a lone number far from a word, for an anchor', async () => {
    const r = (await new NativePdfReader().extract(buildPdf([{ items: [{ x: 72, y: 700, text: 'Total', size: 11 }, { x: 300, y: 704, text: '1', size: 7 }, { x: 72, y: 680, text: '2', size: 11 }, { x: 72, y: 640, text: 'Body words here to keep the size', size: 11 }] }]))).extras?.links ?? [];
    expect(r).toEqual([]);
  });
});
