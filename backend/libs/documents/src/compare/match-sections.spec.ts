/**
 * @file    match-sections.spec.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Tests of the structure-aware comparison: sections are cut at the headings, matched by their content and not by their place, and reported as added, removed, moved, renumbered or changed, each pair with a score.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @story    US-CMP01-002
 * @ac       AC-CMP-06, AC-CMP-07, AC-CMP-08, AC-CMP-09
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-002-BE-02
 */


import { detectHeadings } from '../structuring/heading-hierarchy';
import { matchSections } from './match-sections';
import { structureOf } from './structure';
import type { Section } from './structure';
import type { CompareOptions, Unit } from './text-units';

const O: CompareOptions = { ignoreWhitespace: true, ignoreCase: false };
const BOX = { x: 0, y: 0, width: 1, height: 1 };

/** A section made by hand: its heading line and the lines of its body. */
function sec(index: number, number: string | null, title: string, ...body: string[]): Section {
  const mk = (text: string, i: number): Unit => ({ ref: `p1b${index * 10 + i}`, page: 1, index: i, text, bbox: BOX, section: title });
  const units = [mk(`${number ?? ''} ${title}`.trim(), 0), ...body.map((t, i) => mk(t, i + 1))];
  return { index, id: `s${index + 1}`, number, title, level: 1, page: 1, label: `${number ?? ''} ${title}`.trim(), units, body: body.join('\n') };
}
const FEES = 'The late fee is five percent of the invoice and is due with the next payment.';
const WARRANTY = 'The warranty period is twelve months from the date of delivery of the goods.';
const TERMS = 'Either party may end the agreement with thirty days of written notice to the other party.';

describe('matchSections', () => {
  it('matches sections by their content and reports no change for the same text', () => {
    const a = [sec(0, '1', 'Fees', FEES), sec(1, '2', 'Warranty', WARRANTY)];
    const r = matchSections(a, [sec(0, '1', 'Fees', FEES), sec(1, '2', 'Warranty', WARRANTY)], O);
    expect(r.map((p) => [p.status, p.score, p.moved, p.renumbered])).toEqual([['unchanged', 1, false, false], ['unchanged', 1, false, false]]);
  });
  it('finds a section that was added and one that was removed (AC-CMP-06)', () => {
    const r = matchSections([sec(0, '1', 'Fees', FEES), sec(1, '2', 'Warranty', WARRANTY)], [sec(0, '1', 'Fees', FEES), sec(1, '2', 'Termination', TERMS)], O);
    expect(r.map((p) => p.status).sort()).toEqual(['added', 'removed', 'unchanged']);
    expect(r.find((p) => p.status === 'added')!.to!.title).toBe('Termination');
    expect(r.find((p) => p.status === 'removed')!.from!.title).toBe('Warranty');
  });
  it('finds a section that was renumbered and one that moved, by content and not by place (AC-CMP-06, AC-CMP-07)', () => {
    const r = matchSections([sec(0, '1', 'Fees', FEES), sec(1, '2', 'Warranty', WARRANTY), sec(2, '3', 'Termination', TERMS)], [sec(0, '1', 'Termination', TERMS), sec(1, '2', 'Fees', FEES), sec(2, '3', 'Warranty', WARRANTY)], O);
    expect(r.every((p) => p.status === 'unchanged' && p.score === 1)).toBe(true);
    expect(r.filter((p) => p.moved)).toHaveLength(1);
    expect(r.filter((p) => p.renumbered).map((p) => p.to!.title).sort()).toEqual(['Fees', 'Termination', 'Warranty']);
    const swapped = matchSections([sec(0, '1', 'Fees', FEES), sec(1, '2', 'Warranty', WARRANTY)], [sec(0, '1', 'Warranty', WARRANTY), sec(1, '2', 'Fees', FEES)], O);
    expect(swapped.filter((p) => p.moved)).toHaveLength(1);
  });
  it('gives the text changes inside a matched section and a score for the match (AC-CMP-08, AC-CMP-09)', () => {
    const r = matchSections([sec(0, '1', 'Fees', FEES)], [sec(0, '1', 'Fees', FEES.replace('five', 'ten'))], O);
    expect(r[0]).toMatchObject({ status: 'changed', moved: false, renumbered: false, retitled: false });
    expect(r[0].score).toBeGreaterThan(0.8);
    expect(r[0].changes).toHaveLength(1);
    expect(r[0].changes[0].segments.some((s) => s.op === 'insert' && s.text === 'ten')).toBe(true);
  });
  it('flags a doubtful match for a person to look at (AC-CMP-09)', () => {
    const r = matchSections([sec(0, '1', 'Fees', FEES, 'Interest is charged monthly on the balance outstanding after the due date.')], [sec(0, '1', 'Charges', FEES.replace('five percent', 'a fixed sum'), 'Interest is charged yearly on the amount still outstanding after the final date.')], O);
    expect(r[0].status).toBe('changed');
    expect(r[0].score).toBeGreaterThanOrEqual(0.5);
    expect(r[0].needsReview).toBe(true);
    expect(r[0].retitled).toBe(true);
  });
  it('does not pair sections that share less than half of their words', () => {
    const r = matchSections([sec(0, '1', 'Fees', FEES)], [sec(0, '1', 'Warranty', WARRANTY)], O);
    expect(r.map((p) => p.status).sort()).toEqual(['added', 'removed']);
  });
  it('keeps the order of the new version and puts a removed section where it was', () => {
    const r = matchSections([sec(0, '1', 'A', FEES), sec(1, '2', 'B', WARRANTY), sec(2, '3', 'C', TERMS)], [sec(0, '1', 'A', FEES), sec(1, '2', 'C', TERMS)], O);
    expect(r.map((p) => (p.to ?? p.from)!.title)).toEqual(['A', 'B', 'C']);
    expect(r[1].status).toBe('removed');
  });
  it('pairs one section once, and ties go to the nearest place', () => {
    const r = matchSections([sec(0, '1', 'One', FEES), sec(1, '2', 'Two', FEES)], [sec(0, '1', 'One', FEES), sec(1, '2', 'Two', FEES)], O);
    expect(r.map((p) => [p.from!.id, p.to!.id])).toEqual([['s1', 's1'], ['s2', 's2']]);
  });
  it('matches 300 sections quickly', () => {
    const mk = (n: number) => Array.from({ length: n }, (_, i) => sec(i, String(i + 1), `Title ${i}`, `Distinct paragraph number ${i} talks about subject${i} alpha${i} beta${i} gamma${i} delta${i}.`));
    const start = Date.now();
    const r = matchSections(mk(300), mk(300).reverse().map((s, i) => ({ ...s, index: i })), O);
    expect(r.filter((p) => p.status === 'unchanged')).toHaveLength(300);
    expect(Date.now() - start).toBeLessThan(5000);
  });
});

describe('structureOf', () => {
  const block = (id: string, text: string, type: 'heading' | 'paragraph', size: number) => ({ id, text, bbox: BOX, size, font: { typeface: 'a', bold: type === 'heading', italic: false, color: '#000' }, type, confidence: 0.9, column: 0, review: false });
  it('cuts the blocks at the headings and takes the number and the title of each', () => {
    const pages = [{ page: 1, columns: 1, width: 600, height: 800, bodySize: 12, blocks: [block('h1', '1. Fees', 'heading', 18), block('b1', 'The late fee is five percent.', 'paragraph', 12), block('h2', '2. Warranty', 'heading', 18), block('b2', 'Twelve months from delivery.', 'paragraph', 12)] }];
    const found = detectHeadings(pages as never);
    const s = structureOf(pages as never, found);
    expect(s.structured).toBe(true);
    expect(s.sections.map((x) => [x.number, x.title, x.body])).toEqual([['1', 'Fees', 'The late fee is five percent.'], ['2', 'Warranty', 'Twelve months from delivery.']]);
    expect(s.units.map((u) => u.section)).toEqual(['1 Fees', '1 Fees', '2 Warranty', '2 Warranty']);
  });
  it('makes one section of a document without headings and says it has no structure', () => {
    const pages = [{ page: 1, columns: 1, width: 600, height: 800, bodySize: 12, blocks: [block('b1', 'Only text here.', 'paragraph', 12)] }];
    const s = structureOf(pages as never, detectHeadings(pages as never));
    expect(s.structured).toBe(false);
    expect(s.sections).toHaveLength(1);
    expect(s.sections[0].label).toBe('whole document');
  });
  it('keeps text before the first heading as a section of its own', () => {
    const pages = [{ page: 1, columns: 1, width: 600, height: 800, bodySize: 12, blocks: [block('b0', 'Preface text.', 'paragraph', 12), block('h1', 'Fees', 'heading', 18), block('b1', 'Body.', 'paragraph', 12)] }];
    const s = structureOf(pages as never, detectHeadings(pages as never));
    expect(s.sections.map((x) => x.title)).toEqual([null, 'Fees']);
  });
});
