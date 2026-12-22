/**
 * @file    key-value-pairs.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the key-value pair finder. In plain words: inline, beside and below pairs, place and confidence, doubtful pairs flagged, wanted labels marked, things that are not pairs.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @story    US-RCH01-004
 * @ac       AC-RCH-14, AC-RCH-15, AC-RCH-16, AC-RCH-17
 * @subtask  ST-RCH01-004-BE-05
 */


import { laidAt } from '../testing/laid-at';
import { findPairs, normalLabel } from './key-value-pairs';

const find = (items: Parameters<typeof laidAt>[1], flag?: number, wanted: string[] = []) => findPairs([laidAt(1, items)], flag, wanted).pairs;

describe('findPairs (US-RCH01-004)', () => {
  it('reads "Label: value" in one block with the place of the value (AC-RCH-14, AC-RCH-15)', () => {
    const p = find([['Invoice No: INV-2041', 72, 100], ['Date: 12 Dec 2026', 72, 120]]);
    expect(p.map((x) => [x.label, x.value, x.pattern, x.confidence, x.page])).toEqual([['Invoice No', 'INV-2041', 'inline', 0.9, 1], ['Date', '12 Dec 2026', 'inline', 0.9, 1]]);
    expect(p[0].bbox).toMatchObject({ x: 72, y: 100 });
  });
  it('reads a label with its value beside it, or just below it (AC-RCH-14, AC-RCH-16)', () => {
    const p = find([['Customer:', 72, 100, 60], ['Asha Rao', 140, 100], ['Address:', 72, 140, 50], ['12 MG Road, Pune', 72, 156]]);
    expect(p.map((x) => [x.label, x.value, x.pattern, x.confidence, x.needsReview])).toEqual([['Customer', 'Asha Rao', 'beside', 0.8, false], ['Address', '12 MG Road, Pune', 'below', 0.65, true]]);
    expect(p[1].reason).toMatch(/below/);
    expect(p[0].bbox.x).toBe(140);
    expect(p[0].labelBbox.x).toBe(72);
  });
  it('flags a pair below the confidence asked for, and not above it (AC-RCH-16)', () => {
    const items: Parameters<typeof laidAt>[1] = [['Address:', 72, 140, 50], ['12 MG Road, Pune', 72, 156]];
    expect(find(items, 0.6)[0].needsReview).toBe(false);
    expect(find(items, 0.7)[0].needsReview).toBe(true);
    expect(find([['Note: ' + 'x'.repeat(250), 72, 100]])[0]).toMatchObject({ confidence: 0.55, needsReview: true });
  });
  it('marks the pairs of the labels the tenant named, ignoring case, spaces and a colon (AC-RCH-17)', () => {
    const p = find([['Invoice No: 1', 72, 100], ['Total: 90', 72, 120]], undefined, ['  invoice   NO: ']);
    expect(p.map((x) => [x.label, x.wanted])).toEqual([['Invoice No', true], ['Total', false]]);
    expect(normalLabel('Invoice  No :')).toBe('invoice no');
  });
  it('does not take times, web addresses, sentences or header and footer text for pairs', () => {
    expect(find([['10:30 start', 72, 100], ['See https://example.org for more', 72, 120], ['http://example.org', 72, 140], ['This long sentence has far too many words to be a label: really', 72, 160], ['Name: Top', 72, 20, undefined, false, 'header'], ['Page: 1', 72, 760, undefined, false, 'footer']])).toEqual([]);
  });
  it('gives a lone label no pair when no value is near it, and never takes another label as its value', () => {
    expect(find([['Name:', 72, 100, 40], ['Phone:', 140, 100, 40]])).toEqual([]);
    expect(find([['Name:', 72, 100, 40], ['Far away', 72, 400]])).toEqual([]);
  });
  it('reads a far value with a low confidence and lists pairs in reading order over several pages', () => {
    const far = find([['Name:', 72, 100, 40], ['Asha', 300, 100]]);
    expect(far[0]).toMatchObject({ confidence: 0.6, needsReview: true, reason: 'the value is far from its label' });
    const two = findPairs([laidAt(1, [['B: 2', 72, 140], ['A: 1', 72, 100]]), laidAt(2, [['C: 3', 72, 100]])]).pairs;
    expect(two.map((x) => [x.id, x.label, x.page])).toEqual([['k1', 'A', 1], ['k2', 'B', 1], ['k3', 'C', 2]]);
  });
  it('stops at the limit and says so', () => {
    const many = laidAt(1, Array.from({ length: 520 }, (_, i): [string, number, number] => [`L${i}: v`, 72, 10 + i * 1.2]));
    const r = findPairs([many]);
    expect(r.pairs).toHaveLength(500);
    expect(r.truncated).toBe(true);
  });
});
