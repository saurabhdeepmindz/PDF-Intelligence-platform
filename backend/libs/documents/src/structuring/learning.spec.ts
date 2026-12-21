/**
 * @file    learning.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of learning from corrections. In plain words: the shape of a text, headings taught and untaught, the kind of document winning over a general lesson, other kinds of document left alone, and the lessons that shaped a result being named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-011
 * @ac       AC-STR-41, AC-STR-42, AC-STR-43, AC-STR-44
 * @contract none
 * @subtask  ST-STR01-011-BE-02
 */


import { laid } from '../testing/laid-pages';
import { detectHeadings } from './heading-hierarchy';
import { applyLessons, keyOf } from './learning';
import type { Lesson } from './learning';

const lesson = (id: string, key: string, verdict: 'heading' | 'content', level = 1, docType = ''): Lesson => ({ id, docType, key, verdict, level });
const PAGES = [laid(1, [['Overview', 'heading', 0.9], ['ARTICLE 12.', 'paragraph'], ['body words', 'paragraph'], ['Notes and remarks', 'heading', 0.9], ['Article 3', 'paragraph'], ['Page 1', 'footer']])];
const run = (lessons: Lesson[], docType: string | null = null) => applyLessons(PAGES, detectHeadings(PAGES), lessons, docType);

describe('keyOf (US-STR01-011)', () => {
  it('gives the shape of a text: numbers as #, one case, one space, no closing sign', () => {
    expect(keyOf('Article 5.')).toBe('article #');
    expect(keyOf('  ARTICLE   12 ')).toBe('article #');
    expect(keyOf('Clause 3.1.2:')).toBe('clause #.#.#');
    expect(keyOf('x'.repeat(300))).toHaveLength(120);
  });
});

describe('applyLessons', () => {
  it('turns a block taught as a heading into one of the level taught, for any number (AC-STR-41)', () => {
    const r = run([lesson('l1', 'article #', 'heading', 2)]);
    expect(r.found.headings.map((h) => [h.text, h.level, h.source])).toEqual([['Overview', 1, 'style'], ['ARTICLE 12.', 2, 'learned'], ['Notes and remarks', 1, 'style'], ['Article 3', 2, 'learned']]);
    expect(r.influences.map((i) => [i.lessonId, i.blockId])).toEqual([['l1', 'p1-b2'], ['l1', 'p1-b5']]);
  });
  it('takes the heading status away from a block taught as not a heading', () => {
    const r = run([lesson('l2', 'notes and remarks', 'content')]);
    expect(r.found.headings.map((h) => h.text)).toEqual(['Overview']);
    expect(r.influences).toEqual([{ lessonId: 'l2', blockId: 'p1-b4', verdict: 'content', level: 1 }]);
  });
  it('names the lessons that shaped the result, and none when nothing matched (AC-STR-44)', () => {
    expect(run([lesson('l3', 'nothing like this', 'heading')]).influences).toEqual([]);
    expect(run([]).influences).toEqual([]);
    expect(run([lesson('l1', 'article #', 'heading', 1)]).influences).toHaveLength(2);
  });
  it('prefers a lesson taught for this kind of document, and leaves lessons of another kind alone', () => {
    const general = lesson('g', 'article #', 'content'), mine = lesson('m', 'article #', 'heading', 2, 'bye-law'), theirs = lesson('t', 'overview', 'content', 1, 'tender');
    expect(run([general, mine], 'bye-law').found.headings.map((h) => h.text)).toEqual(['Overview', 'ARTICLE 12.', 'Notes and remarks', 'Article 3']);
    expect(run([general, mine], null).found.headings.map((h) => h.text)).toEqual(['Overview', 'Notes and remarks']);
    expect(run([theirs], 'bye-law').found.headings.map((h) => h.text)).toEqual(['Overview', 'Notes and remarks']);
    expect(run([theirs], 'bye-law').influences).toEqual([]);
  });
  it('never skips a level and leaves headers and footers alone', () => {
    const deep = [laid(1, [['Page 1', 'footer'], ['Section 9', 'paragraph']])];
    expect(applyLessons(deep, detectHeadings(deep), [lesson('d', 'page #', 'heading', 1), lesson('s', 'section #', 'heading', 4)], null).found.headings.map((h) => [h.text, h.level])).toEqual([['Section 9', 1]]);
  });
  it('gives one section when every heading is untaught', () => {
    const one = [laid(1, [['Only heading', 'heading', 0.9], ['text', 'paragraph']])];
    expect(applyLessons(one, detectHeadings(one), [lesson('x', 'only heading', 'content')], null).found).toMatchObject({ single: true, headings: [] });
  });
});
