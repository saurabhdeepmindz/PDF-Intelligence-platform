/**
 * @file    heading-hierarchy.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of heading and hierarchy detection. In plain words: levels from bookmarks, numbers and looks; any depth; no skipped step; page and box kept; no headings gives one section with a note.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-001
 * @ac       AC-STR-01, AC-STR-02, AC-STR-03, AC-STR-04
 * @contract API-CNT-06
 * @subtask  ST-STR01-001-BE-02
 */


import type { OutlineInfo } from '../extraction/content-model';
import type { LaidPage } from '../extraction/layout-analysis.policy';
import { NO_HEADINGS_NOTE, detectHeadings } from './heading-hierarchy';

type B = [text: string, size: number, bold: boolean, type?: string];
let n = 0;
const page = (no: number, blocks: B[]): LaidPage => ({ page: no, width: 612, height: 792, bodySize: 11, columns: 1, blocks: blocks.map(([text, size, bold, type], i) => ({ id: `p${no}-b${i + 1}`, type: type ?? 'heading', confidence: 0.8, column: 1, review: false, text, size, bbox: { x: 72, y: 100 + 30 * i + (n += 1) * 0, width: 200, height: size }, font: { typeface: 'F', bold, italic: false, color: '#000000' }, cues: {} })) } as unknown as LaidPage);
const outline = (items: Array<[string, number, number]>, source: 'bookmarks' | 'tags' = 'bookmarks'): OutlineInfo => (source === 'bookmarks'
  ? { source, items: items.map(([title, level, pageNo]) => ({ title, level, page: pageNo })), tagged: false, tagHeadings: [] }
  : { source, items: [], tagged: true, tagHeadings: items.map(([title, level, pageNo]) => ({ role: `H${level}`, level, page: pageNo, title })) });
const levels = (r: ReturnType<typeof detectHeadings>): Array<[string, number]> => r.headings.map((h) => [h.text, h.level]);

describe('detectHeadings (US-STR01-001)', () => {
  it('gives the level from the number of a numbered heading: main sections, subsections and nested subsections (AC-STR-01)', () => {
    const r = detectHeadings([page(1, [['1 Scope', 16, true], ['1.1 Aim', 13, true], ['1.1.1 Detail', 12, true], ['2. Terms', 16, true]])]);
    expect(levels(r)).toEqual([['1 Scope', 1], ['1.1 Aim', 2], ['1.1.1 Detail', 3], ['2. Terms', 1]]);
    expect(r.headings.map((h) => [h.source, h.number])).toEqual([['numbering', '1'], ['numbering', '1.1'], ['numbering', '1.1.1'], ['numbering', '2']]);
  });
  it('supports nesting to any depth found in the document (AC-STR-02)', () => {
    const r = detectHeadings([page(1, [['1 A', 16, true], ['1.1 B', 15, true], ['1.1.1 C', 14, true], ['1.1.1.1 D', 13, true], ['1.1.1.1.1 E', 12, true], ['1.1.1.1.1.1 F', 11, true]])]);
    expect(r.headings.map((h) => h.level)).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it('gives the level from how big and bold an unnumbered heading is compared with the others', () => {
    const r = detectHeadings([page(1, [['Introduction', 18, true], ['Background', 14, true], ['Aims', 14, true], ['Method', 18, true], ['Notes', 14, false]])]);
    expect(levels(r)).toEqual([['Introduction', 1], ['Background', 2], ['Aims', 2], ['Method', 1], ['Notes', 2]]);
    expect(r.headings.every((h) => h.source === 'style')).toBe(true);
  });
  it('takes the level from the bookmarks of the file when they name the heading, and from the tagged headings when there are no bookmarks', () => {
    const p = [page(1, [['Overview', 14, true], ['Deep dive', 14, true]]), page(2, [['Wrap up', 14, true]])];
    const viaBookmarks = detectHeadings(p, outline([['Overview', 1, 1], ['Deep dive', 2, 1], ['Wrap up', 1, 2]]));
    expect(levels(viaBookmarks)).toEqual([['Overview', 1], ['Deep dive', 2], ['Wrap up', 1]]);
    expect(viaBookmarks.headings.map((h) => [h.source, h.confidence])).toEqual([['bookmark', 0.95], ['bookmark', 0.95], ['bookmark', 0.95]]);
    const viaTags = detectHeadings(p, outline([['overview', 1, 1], ['DEEP  dive', 2, 1]], 'tags'));
    expect(levels(viaTags)).toEqual([['Overview', 1], ['Deep dive', 2], ['Wrap up', 2]].map(([t, l]) => [t, l === 2 && t === 'Wrap up' ? 1 : l]));
    expect(viaTags.headings.map((h) => h.source)).toEqual(['tag', 'tag', 'style']);
  });
  it('ignores a bookmark that points to another page', () => {
    const r = detectHeadings([page(1, [['Overview', 14, true]])], outline([['Overview', 3, 4]]));
    expect(r.headings[0]).toMatchObject({ level: 1, source: 'style' });
  });
  it('never skips a level: a deep heading after a top heading becomes the next level down', () => {
    const r = detectHeadings([page(1, [['1.2.3 Deep', 12, true], ['1 Top', 16, true], ['1.1.1 Deeper', 12, true]])]);
    expect(r.headings.map((h) => h.level)).toEqual([1, 1, 2]);
  });
  it('ties every heading to its page and box in the source (AC-STR-03)', () => {
    const r = detectHeadings([page(1, [['1 One', 16, true]]), page(3, [['2 Two', 16, true]])]);
    expect(r.headings.map((h) => [h.id, h.page])).toEqual([['p1-b1', 1], ['p3-b1', 3]]);
    expect(r.headings.every((h) => h.bbox.width > 0 && h.bbox.height > 0)).toBe(true);
  });
  it('returns a document with no headings as one section with a note, not refused (AC-STR-04)', () => {
    const r = detectHeadings([page(1, [['Just words in a paragraph here.', 11, false, 'paragraph']])]);
    expect(r).toEqual({ title: null, headings: [], single: true, note: NO_HEADINGS_NOTE });
    expect(detectHeadings([])).toMatchObject({ single: true, headings: [] });
  });
  it('keeps the title apart from the headings', () => {
    const r = detectHeadings([page(1, [['Annual Report', 24, true, 'title'], ['1 Summary', 16, true]])]);
    expect(r.title).toMatchObject({ text: 'Annual Report', page: 1, id: 'p1-b1' });
    expect(levels(r)).toEqual([['1 Summary', 1]]);
    expect(detectHeadings([page(1, [['Annual Report', 24, true, 'title']])])).toMatchObject({ single: true, title: { text: 'Annual Report' } });
  });
});
