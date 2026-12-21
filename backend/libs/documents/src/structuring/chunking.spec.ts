/**
 * @file    chunking.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of large document handling. In plain words: chunks overlap; every page is covered; a heading in the overlap appears once; levels stay consistent across chunks; a failing chunk is retried and reported without losing the others; settings are kept in a safe range.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-005
 * @ac       AC-STR-17, AC-STR-18, AC-STR-19, AC-STR-20
 * @contract API-CNT-06
 * @subtask  ST-STR01-005-BE-02
 */


import { laid } from '../testing/laid-pages';
import { chunkPages, safe, structureInChunks } from './chunking';
import type { ChunkProcessor } from './chunking';
import { detectHeadings } from './heading-hierarchy';

const pages = (n: number) => Array.from({ length: n }, (_, i) => laid(i + 1, [[`${i + 1} Section ${i + 1}`, 'heading', 0.9], ['text of the page', 'paragraph']]));
const ok: ChunkProcessor = async (_c, base) => base;

describe('chunkPages (US-STR01-005)', () => {
  it('cuts the pages into overlapping chunks that cover every page (AC-STR-17)', () => {
    const c = chunkPages(pages(10), 4, 1);
    expect(c.map((x) => [x.from, x.to, x.owns])).toEqual([[1, 4, 1], [4, 7, 5], [7, 10, 8]]);
    const covered = new Set(c.flatMap((x) => x.pages.map((p) => p.page)));
    expect(covered.size).toBe(10);
  });
  it('makes one chunk of a small document, and none of an empty one', () => {
    expect(chunkPages(pages(3), 50, 2)).toHaveLength(1);
    expect(chunkPages([], 50, 2)).toEqual([]);
    expect(chunkPages(pages(4), 4, 1)).toHaveLength(1);
  });
  it('keeps the settings in a safe range', () => {
    expect(safe(undefined)).toEqual({ size: 50, overlap: 2, retries: 2 });
    expect(safe({ size: 0, overlap: 9, retries: 99 })).toEqual({ size: 1, overlap: 0, retries: 5 });
    expect(safe({ size: 5, overlap: 9, retries: -1 })).toEqual({ size: 5, overlap: 4, retries: 0 });
  });
});

describe('structureInChunks', () => {
  const all = pages(10), found = detectHeadings(all);
  it('joins the chunks into the same hierarchy as a single pass, each heading once (AC-STR-18, AC-STR-19)', async () => {
    const r = await structureInChunks(all, found, { size: 4, overlap: 2, retries: 0 }, ok);
    expect(r.found.headings.map((h) => h.id)).toEqual(found.headings.map((h) => h.id));
    expect(r.found.headings).toHaveLength(10);
    expect(r.report).toEqual({ chunks: 4, retried: 0, failures: [] });
  });
  it('decides a heading in the overlap once, by the chunk before it', async () => {
    const seen: string[] = [];
    const spy: ChunkProcessor = async (c, base) => { seen.push(`${c.index}:${base.headings.map((h) => h.page).join(',')}`); return { ...base, headings: base.headings.map((h) => ({ ...h, text: `${h.text} @${c.index}` })) }; };
    const r = await structureInChunks(all, found, { size: 5, overlap: 1, retries: 0 }, spy);
    expect(r.found.headings.filter((h) => h.page === 5).map((h) => h.text)).toEqual(['5 Section 5 @0']);
    expect(r.found.headings).toHaveLength(10);
    expect(seen).toEqual(['0:1,2,3,4,5', '1:5,6,7,8,9', '2:9,10']);
  });
  it('retries a failing chunk and reports it when the tries are used up, keeping the other chunks (AC-STR-20)', async () => {
    let calls = 0;
    const flaky: ChunkProcessor = async (c, base) => { if (c.index === 1) { calls += 1; throw new Error('model timed out'); } return { ...base, headings: base.headings.map((h) => ({ ...h, origin: 'ai' as const })) }; };
    const r = await structureInChunks(all, found, { size: 4, overlap: 1, retries: 2 }, flaky);
    expect(calls).toBe(3);
    expect(r.report.failures).toEqual([{ chunk: 1, from: 4, to: 7, attempts: 3, reason: 'model timed out' }]);
    expect(r.found.headings).toHaveLength(10);
    expect(r.found.headings.map((h) => h.origin)).toEqual(['ai', 'ai', 'ai', 'ai', 'rules', 'rules', 'rules', 'ai', 'ai', 'ai']);
  });
  it('recovers when a retry succeeds and counts the retry', async () => {
    let n = 0;
    const once: ChunkProcessor = async (_c, base) => { n += 1; if (n === 1) throw new Error('blip'); return base; };
    const r = await structureInChunks(all, found, { size: 5, overlap: 1, retries: 2 }, once);
    expect(r.report).toMatchObject({ retried: 1, failures: [] });
  });
  it('keeps levels consistent when a chunk gives a level that would skip a step', async () => {
    const deep: ChunkProcessor = async (c, base) => ({ ...base, headings: base.headings.map((h) => (c.index === 1 ? { ...h, level: 4 } : h)) });
    const r = await structureInChunks(all, found, { size: 5, overlap: 1, retries: 0 }, deep);
    expect(r.found.headings.map((h) => h.level)).toEqual([1, 1, 1, 1, 1, 2, 3, 4, 4, 1]);
  });
  it('gives one section when nothing is left', async () => {
    const none = await structureInChunks(pages(2), { ...found, headings: [] }, safe(undefined), ok);
    expect(none.found).toMatchObject({ single: true, headings: [] });
    expect((await structureInChunks([], { ...found, headings: [] }, safe(undefined), ok)).report.chunks).toBe(0);
  });
});
