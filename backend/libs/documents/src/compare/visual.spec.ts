/**
 * @file    visual.spec.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Tests of the visual comparison: the regions that differ are listed page by page with their box in points and as a share of the page, a changed block is a region on both sides, and the overlay says whether the pages are aligned.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-CMP01-005
 * @ac       AC-CMP-18, AC-CMP-19, AC-CMP-20, AC-CMP-21
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-005-BE-02
 */

import type { Change } from './compare-units';
import { visualOf } from './visual';

const place = (page: number, x: number, y: number, text = 't') => ({ ref: `p${page}b1`, page, section: null, bbox: { x, y, width: 100, height: 20 }, text });
const added: Change = { kind: 'added', from: null, to: place(2, 50, 100), similarity: null, segments: [] };
const deleted: Change = { kind: 'deleted', from: place(1, 10, 20), to: null, similarity: null, segments: [] };
const changed: Change = { kind: 'changed', from: place(2, 50, 200), to: place(2, 50, 210), similarity: 0.8, segments: [] };
const A4 = { width: 600, height: 800 };

describe('visualOf (US-CMP01-005)', () => {
  it('lists the regions that differ page by page, in points from the top left (AC-CMP-18, AC-CMP-20)', () => {
    const v = visualOf([deleted, added, changed], [A4, A4], [A4, A4], false, true);
    expect(v).toMatchObject({ unit: 'pt', origin: 'top-left', regionCount: 4, pagesWithDifferences: 2 });
    expect(v.pages.map((p) => p.page)).toEqual([1, 2]);
    expect(v.pages[0].regions).toEqual([expect.objectContaining({ side: 'from', kind: 'deleted', changeId: 0, page: 1, bbox: { x: 10, y: 20, width: 100, height: 20 } })]);
    expect(v.pages[1].regions.map((r) => `${r.side}:${r.kind}:${r.changeId}`)).toEqual(['to:added:1', 'from:changed:2', 'to:changed:2']);
  });
  it('gives each region as a share of its page so a viewer can draw it on a picture of any size (AC-CMP-20)', () => {
    const v = visualOf([deleted], [A4], [A4], true, true);
    expect(v.pages[0].regions[0].relative).toEqual({ x: 0.0167, y: 0.025, width: 0.1667, height: 0.025 });
  });
  it('says whether the two pages can be laid over each other (AC-CMP-19)', () => {
    expect(visualOf([changed], [A4, A4], [A4, A4], true, true).pages[0].aligned).toBe(true);
    expect(visualOf([changed], [A4, A4], [A4, { width: 612, height: 792 }], true, true).pages[0].aligned).toBe(false);
    expect(visualOf([added], [A4], [A4, A4], true, true).pages[0]).toMatchObject({ from: null, aligned: false });
  });
  it('has no relative box without a page size, and no pages when nothing differs', () => {
    expect(visualOf([added], [], [], false, false).pages[0].regions[0].relative).toBeNull();
    expect(visualOf([], [A4], [A4], true, true)).toMatchObject({ regionCount: 0, pagesWithDifferences: 0, pages: [] });
  });
  it('remembers whether the pictures of each version can be had (AC-CMP-21)', () => {
    expect(visualOf([added], [A4, A4], [A4, A4], false, true)).toMatchObject({ imagesFrom: false, imagesTo: true });
  });
  it('keeps a region inside its page', () => {
    const out: Change = { kind: 'added', from: null, to: { ...place(1, 580, 790), bbox: { x: 580, y: 790, width: 100, height: 40 } }, similarity: null, segments: [] };
    expect(visualOf([out], [A4], [A4], true, true).pages[0].regions[0].relative).toMatchObject({ width: 0.1667, height: 0.05 });
  });
});
