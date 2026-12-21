/**
 * @file    type-profile.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of type profiles. In plain words: a profile is checked in plain words, only plain words are accepted, words match whole words at the start of a text, and the profile finds the headings the general rules miss.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-010
 * @ac       AC-STR-37, AC-STR-38, AC-STR-39, AC-STR-40
 * @contract none
 * @subtask  ST-STR01-010-BE-02
 */


import { laid } from '../testing/laid-pages';
import { detectHeadings } from './heading-hierarchy';
import { applyProfile, checkProfile, levelOf } from './type-profile';
import type { TypeProfile } from './type-profile';

const PROFILE: TypeProfile = { code: 'bye-law', version: 3, name: 'Bye-law', docType: 'bye-law', definition: { words: [{ word: 'Chapter', level: 1 }, { word: 'Article', level: 2 }, { word: 'Whereas', level: 1 }, { word: 'Article Schedule', level: 3 }], flagBelowPercent: null } };
const ok = { code: 'bye-law', name: 'Bye-law', docType: 'bye-law', definition: PROFILE.definition };

describe('checkProfile (US-STR01-010)', () => {
  it('accepts a profile of known document type with plain words (AC-STR-37)', () => {
    expect(checkProfile(ok)).toEqual([]);
    expect(checkProfile({ ...ok, docType: 'tender', definition: { words: [{ word: 'Part A', level: 1 }], flagBelowPercent: 70 } })).toEqual([]);
  });
  it.each([
    ['a bad code', { ...ok, code: 'Bye Law' }, 'code'],
    ['no name', { ...ok, name: '  ' }, 'name'],
    ['an unknown type', { ...ok, docType: 'novel' }, 'doc_type'],
    ['no words', { ...ok, definition: { words: [], flagBelowPercent: null } }, 'words'],
    ['no list', { ...ok, definition: {} }, 'words'],
    ['a pattern as a word', { ...ok, definition: { words: [{ word: '(a+)+$', level: 1 }], flagBelowPercent: null } }, 'words[0].word'],
    ['a word twice', { ...ok, definition: { words: [{ word: 'Article', level: 1 }, { word: 'article', level: 2 }], flagBelowPercent: null } }, 'words[1].word'],
    ['a level out of range', { ...ok, definition: { words: [{ word: 'Article', level: 7 }], flagBelowPercent: null } }, 'words[0].level'],
    ['a score out of range', { ...ok, definition: { words: [{ word: 'Article', level: 1 }], flagBelowPercent: 101 } }, 'flag_below'],
    ['too many words', { ...ok, definition: { words: Array.from({ length: 51 }, (_, i) => ({ word: `W${i}`, level: 1 })), flagBelowPercent: null } }, 'words'],
  ])('refuses %s, naming the field', (_n, p, field) => {
    expect(checkProfile(p).map((x) => x.field)).toContain(field);
  });
});

describe('levelOf', () => {
  it('matches whole words at the start of a short text, the longest word first', () => {
    const w = PROFILE.definition.words;
    expect([levelOf('Article 5 Duties', w), levelOf('article 7', w), levelOf('Chapter', w), levelOf('Whereas the parties', w)]).toEqual([2, 2, 1, 1]);
    expect(levelOf('Article Schedule 2', w)).toBe(3);
    expect(levelOf('Articles of association', w)).toBeNull();
    expect(levelOf('See Article 5', w)).toBeNull();
    expect(levelOf(`Article ${'x'.repeat(200)}`, w)).toBeNull();
  });
});

describe('applyProfile (AC-STR-38)', () => {
  const pages = [laid(1, [['Chapter 1 General', 'heading', 0.9], ['Article 1 Name', 'paragraph', 0.9], ['body words', 'paragraph'], ['Article 2 Scope', 'heading', 0.6], ['Whereas the society', 'list'], ['Articles of association are kept', 'paragraph'], ['Page 1', 'footer']])];
  const r = applyProfile(pages, detectHeadings(pages), PROFILE);
  it('finds the headings the general rules miss and gives each the level of the profile', () => {
    expect(r.headings.map((h) => [h.text, h.level, h.source])).toEqual([['Chapter 1 General', 1, 'profile'], ['Article 1 Name', 2, 'profile'], ['Article 2 Scope', 2, 'profile'], ['Whereas the society', 1, 'profile']]);
    expect(r.headings.every((h) => h.confidence >= 0.9 && h.origin !== 'ai')).toBe(true);
  });
  it('leaves other text, footers and headings that match no word as they were', () => {
    const only = [laid(1, [['Overview', 'heading', 0.9], ['Article 3 Fees', 'paragraph']])];
    const x = applyProfile(only, detectHeadings(only), PROFILE);
    expect(x.headings.map((h) => [h.text, h.level, h.source])).toEqual([['Overview', 1, 'style'], ['Article 3 Fees', 2, 'profile']]);
    const none = [laid(1, [['plain text here', 'paragraph']])];
    expect(applyProfile(none, detectHeadings(none), PROFILE)).toMatchObject({ single: true, headings: [] });
  });
  it('never skips a level', () => {
    const deep = [laid(1, [['Article 1 Deep', 'paragraph']])];
    expect(applyProfile(deep, detectHeadings(deep), PROFILE).headings[0].level).toBe(1);
  });
});
