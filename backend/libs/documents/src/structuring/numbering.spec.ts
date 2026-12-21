/**
 * @file    numbering.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of numbering and sequence preservation. In plain words: printed numbers are kept as written, in the original order, apart from internal ids; gaps, repeats and steps back are listed and never corrected.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-003
 * @ac       AC-STR-09, AC-STR-10, AC-STR-11, AC-STR-12
 * @contract API-CNT-06
 * @subtask  ST-STR01-003-BE-02
 */


import type { Heading } from './heading-hierarchy';
import { numberingOf, ordinal, parseNumber } from './numbering';

const heads = (...t: string[]): Heading[] => t.map((text, i) => ({ id: `p1-b${i + 1}`, text, level: 1, page: 1, bbox: { x: 0, y: 0, width: 1, height: 1 }, source: 'style', number: null, confidence: 0.8 }));
const printed = (...t: string[]) => numberingOf(heads(...t)).entries.map((e) => e.printed);

describe('parseNumber (US-STR01-003)', () => {
  it('keeps the printed number exactly as written (AC-STR-09)', () => {
    expect(printed('1.1.a Scope', '2. Terms', '1.2.3 Deep', '10 Ten')).toEqual(['1.1.a', '2.', '1.2.3', '10']);
    expect(parseNumber('2. Terms')).toMatchObject({ printed: '2.', label: '2', title: 'Terms' });
    expect(parseNumber('1.1.a Scope')).toMatchObject({ label: '1.1.a', title: 'Scope' });
  });
  it('reads words such as Annexure A, Appendix B and Article IV', () => {
    expect(printed('Annexure A Fees', 'Appendix B: Forms', 'Article IV Duties', 'Schedule 2')).toEqual(['Annexure A', 'Appendix B', 'Article IV', 'Schedule 2']);
    expect(parseNumber('Annexure A Fees')).toMatchObject({ keyword: 'Annexure', label: 'A', title: 'Fees' });
    expect(parseNumber('Appendix B: Forms')).toMatchObject({ label: 'B', title: 'Forms' });
  });
  it('reads bracketed and lettered markers', () => {
    expect(printed('(a) First', '(iv) Fourth', 'b) Second')).toEqual(['(a)', '(iv)', 'b)']);
  });
  it('gives no number to a heading without one, and does not mistake a word for a number', () => {
    expect(printed('Introduction', 'The scope of work', 'A new start')).toEqual([null, null, null]);
  });
});

describe('ordinal', () => {
  it('knows numbers, letters and roman numbers', () => {
    expect(ordinal('7')).toEqual({ kind: 'number', n: 7 });
    expect(ordinal('c')).toEqual({ kind: 'letter', n: 3 });
    expect(ordinal('iv')).toEqual({ kind: 'roman', n: 4 });
    expect(ordinal('XII')).toEqual({ kind: 'roman', n: 12 });
    expect(ordinal('i')).toEqual({ kind: 'letter', n: 9 });
  });
});

describe('numberingOf', () => {
  it('keeps the original order and an order number apart from the printed number (AC-STR-10, AC-STR-11)', () => {
    const n = numberingOf(heads('2 Second', '1 First', '3 Third'));
    expect(n.entries.map((e) => [e.order, e.printed, e.headingId])).toEqual([[0, '2', 'p1-b1'], [1, '1', 'p1-b2'], [2, '3', 'p1-b3']]);
  });
  it('is quiet about a clean sequence at every depth', () => {
    expect(numberingOf(heads('1 A', '1.1 B', '1.2 C', '2 D', '2.1 E', 'Annexure A X', 'Annexure B Y', '(a) p', '(b) q')).observations).toEqual([]);
  });
  it('lists a gap, a repeat and a step back as found, and changes nothing (AC-STR-12)', () => {
    const n = numberingOf(heads('1 A', '2 B', '4 D', '4 D again', '3 C', '2.1 X', '2.3 Z'));
    expect(n.observations.map((o) => [o.kind, o.printed, o.expected])).toEqual([['gap', '4', '3'], ['repeat', '4', '5'], ['out_of_order', '3', '5'], ['gap', '2.3', '2']]);
    expect(n.entries.map((e) => e.printed)).toEqual(['1', '2', '4', '4', '3', '2.1', '2.3']);
    expect(n.observations[0].message).toMatch(/1 number\(s\) are missing before 4/);
  });
  it('checks each kind and each parent on its own', () => {
    expect(numberingOf(heads('1 A', '1.1 B', '2 C', '2.1 D', 'Annexure A X', 'Annexure B Y')).observations).toEqual([]);
    expect(numberingOf(heads('Annexure A X', 'Annexure C Z')).observations).toMatchObject([{ kind: 'gap', printed: 'Annexure C' }]);
  });
});
