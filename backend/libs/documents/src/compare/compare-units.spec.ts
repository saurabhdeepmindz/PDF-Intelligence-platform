/**
 * @file    compare-units.spec.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Tests of the difference of two texts: blocks that stayed, were added, deleted or changed, and the words inside a changed block.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-CMP-02, AC-CMP-03
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-02
 */


import { compareUnits } from './compare-units';
import { lcsPairs, likeness, wordSegments } from './diff';
import { keyOf, unitsOf } from './text-units';
import type { CompareOptions } from './text-units';

const O: CompareOptions = { ignoreWhitespace: true, ignoreCase: false };
const BOX = { x: 0, y: 0, width: 1, height: 1 };
const pages = (...texts: string[][]) => texts.map((blocks, i) => ({ page: i + 1, width: 600, height: 800, blocks: blocks.map((text) => ({ text, bbox: BOX, size: 10, font: { typeface: 'a', bold: false, italic: false, color: '#000' } })) }));
const units = (...t: string[][]) => unitsOf(pages(...t), []);

describe('lcsPairs and likeness', () => {
  it('matches the longest common run', () => {
    expect(lcsPairs(['a', 'b', 'c', 'd'], ['a', 'c', 'd', 'e'])).toEqual([[0, 0], [2, 1], [3, 2]]);
    expect(lcsPairs([], ['a'])).toEqual([]);
    expect(lcsPairs(['a', 'x', 'b'], ['a', 'y', 'b'])).toEqual([[0, 0], [2, 2]]);
  });
  it('measures how alike two texts are', () => {
    expect(likeness('the fee is five percent', 'the fee is five percent')).toBe(1);
    expect(likeness('the fee is five percent', 'the fee is ten percent')).toBeGreaterThan(0.7);
    expect(likeness('alpha beta', 'gamma delta')).toBe(0);
  });
});

describe('wordSegments', () => {
  it('shows the words that stayed, were deleted and were added', () => {
    expect(wordSegments('the fee is five percent', 'the fee is ten percent')).toEqual([{ op: 'equal', text: 'the fee is' }, { op: 'delete', text: 'five' }, { op: 'insert', text: 'ten' }, { op: 'equal', text: 'percent' }]);
  });
  it('gives a very long block as one deletion and one insertion', () => {
    const long = Array.from({ length: 700 }, (_, i) => `w${i}`).join(' ');
    expect(wordSegments(long, `${long} x`).map((s) => s.op)).toEqual(['delete', 'insert']);
  });
  it('can ignore the case', () => { expect(wordSegments('Hello World', 'hello world', true)).toEqual([{ op: 'equal', text: 'hello world' }]); });
});

describe('compareUnits', () => {
  it('reports no change for the same text', () => {
    const r = compareUnits(units(['A one.', 'B two.']), units(['A one.', 'B two.']), O);
    expect(r).toEqual({ changes: [], unchanged: 2 });
  });
  it('lists added, deleted and changed blocks with their pages', () => {
    const from = units(['Intro text here.', 'The late fee is five percent of the invoice.'], ['Old clause to remove entirely.']);
    const to = units(['Intro text here.', 'The late fee is ten percent of the invoice.'], ['A brand new warranty clause appears.']);
    const r = compareUnits(from, to, O);
    expect(r.unchanged).toBe(1);
    expect(r.changes.map((c) => c.kind)).toEqual(['changed', 'deleted', 'added']);
    expect(r.changes[0]).toMatchObject({ from: { page: 1, ref: 'p1b2' }, to: { page: 1, ref: 'p1b2' } });
    expect(r.changes[0].segments.some((s) => s.op === 'insert' && s.text === 'ten')).toBe(true);
    expect(r.changes[1]).toMatchObject({ from: { page: 2 }, to: null });
    expect(r.changes[2]).toMatchObject({ from: null, to: { page: 2 } });
  });
  it('keeps the order of the new version and finds a block that moved as deleted and added', () => {
    const r = compareUnits(units(['First block of text.', 'Second block of words.', 'Third block of letters.']), units(['Second block of words.', 'Third block of letters.', 'First block of text.']), O);
    expect(r.unchanged).toBe(2);
    expect(r.changes.map((c) => c.kind)).toEqual(['deleted', 'added']);
  });
  it('ignores spaces and, when asked, the case', () => {
    expect(compareUnits(units(['a   b  c d.']), units(['a b c d.']), O).changes).toEqual([]);
    expect(compareUnits(units(['a   b  c d.']), units(['a b c d.']), { ignoreWhitespace: false, ignoreCase: false }).changes).toHaveLength(1);
    expect(compareUnits(units(['Alpha Beta Gamma.']), units(['alpha beta gamma.']), { ...O, ignoreCase: true }).changes).toEqual([]);
    expect(keyOf('  A  B ', O)).toBe('A B');
  });
  it('gives the section from the outline where it is known', () => {
    const u = unitsOf(pages(['x one'], ['y two']), [{ title: 'Terms', level: 1, page: 1 }, { title: 'Fees', level: 1, page: 2 }]);
    expect(u.map((x) => x.section)).toEqual(['Terms', 'Fees']);
    expect(units(['z'])[0].section).toBeNull();
  });
  it('compares a long list quickly', () => {
    const a = Array.from({ length: 1500 }, (_, i) => `block number ${i} of text`);
    const b = a.map((t, i) => (i % 100 === 0 ? `${t} changed` : t));
    const start = Date.now();
    const r = compareUnits(units(a), units(b), O);
    expect(r.changes).toHaveLength(15);
    expect(Date.now() - start).toBeLessThan(5000);
  });
});
