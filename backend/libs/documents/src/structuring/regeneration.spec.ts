/**
 * @file    regeneration.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of re-generation. In plain words: page ranges are read and checked, a section becomes its pages, and only the headings inside the range come from the new build.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-009
 * @ac       AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36
 * @contract API-CNT-07
 * @subtask  ST-STR01-009-BE-02
 */


import { buildCanonical } from './canonical-output';
import type { CanonicalDocument } from './canonical-output';
import { detectHeadings } from './heading-hierarchy';
import { numberingOf } from './numbering';
import { combine, pagesOfSection, parsePages } from './regeneration';
import { associate } from './section-association';
import { laid } from '../testing/laid-pages';

const PAGES = [laid(1, [['1 One', 'heading'], ['a', 'paragraph'], ['1.1 Sub', 'heading'], ['b', 'paragraph']]), laid(2, [['c', 'paragraph'], ['2 Two', 'heading'], ['d', 'paragraph']]), laid(3, [['e', 'paragraph'], ['3 Three', 'heading'], ['f', 'paragraph']])];
const build = (found = detectHeadings(PAGES)): CanonicalDocument => buildCanonical({ documentId: 'd', version: 1, pageCount: 3, fallbackTitle: null, found, association: associate(PAGES, found), numbering: numberingOf(found.headings), ai: { model: null, asked: 0, changed: 0, skipped: 0, limit: 20, failed: null }, chunks: { chunks: 1, retried: 0, failures: [] }, flagBelow: 0.6 });

describe('parsePages (US-STR01-009)', () => {
  it('reads a page and a range, and says what is wrong in plain words (AC-STR-33)', () => {
    expect(parsePages('4', 9)).toEqual([4, 4]);
    expect(parsePages(' 3-5 ', 9)).toEqual([3, 5]);
    expect(parsePages('0', 9)).toMatch(/same or a later page/);
    expect(parsePages('5-3', 9)).toMatch(/same or a later page/);
    expect(parsePages('3-12', 9)).toBe('the document has 9 page(s)');
    expect(parsePages('a-b', 9)).toMatch(/give a page/);
    expect(parsePages('1,3', 9)).toMatch(/give a page/);
  });
});

describe('pagesOfSection', () => {
  const d = build();
  it('gives the pages a section covers: up to the page of the next heading of its level or higher', () => {
    expect(pagesOfSection(d, 's0')).toEqual([1, 2]);
    expect(pagesOfSection(d, 's1')).toEqual([1, 2]);
    expect(pagesOfSection(d, 's2')).toEqual([2, 3]);
    expect(pagesOfSection(d, 's3')).toEqual([3, 3]);
  });
  it('knows no section that is not in the structure', () => {
    expect(pagesOfSection(d, 's9')).toBeUndefined();
  });
});

describe('combine', () => {
  const previous = build();
  const changed = detectHeadings(PAGES);
  changed.headings = changed.headings.map((h) => ({ ...h, text: `${h.text} (new)`, origin: 'ai' as const }));
  it('takes the headings inside the range from the new build and keeps those outside as the last build had them (AC-STR-34)', () => {
    const r = combine(previous, changed, [2, 2]);
    expect(r.headings.map((h) => [h.text, h.origin])).toEqual([['1 One', 'rules'], ['1.1 Sub', 'rules'], ['2 Two (new)', 'ai'], ['3 Three', 'rules']]);
  });
  it('keeps the position and the level of the headings kept', () => {
    const r = combine(previous, changed, [3, 3]);
    expect(r.headings.map((h) => [h.id, h.level, h.page])).toEqual([['p1-b1', 1, 1], ['p1-b3', 2, 1], ['p2-b2', 1, 2], ['p3-b2', 1, 3]]);
  });
  it('gives the new build when there is no range or no earlier build', () => {
    expect(combine(previous, changed, null)).toBe(changed);
    expect(combine(null, changed, [1, 1])).toBe(changed);
  });
  it('gives one section when no heading is left', () => {
    const none = combine(previous, { ...changed, headings: [] }, [1, 3]);
    expect(none).toMatchObject({ headings: [], single: true });
  });
});
