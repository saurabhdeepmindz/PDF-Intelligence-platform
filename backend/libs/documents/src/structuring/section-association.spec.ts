/**
 * @file    section-association.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of content-to-section association. In plain words: content goes under the heading above it in order; content before the first heading gets an opening section; nothing is lost; doubtful content is flagged; noise is left out.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-002
 * @ac       AC-STR-05, AC-STR-06, AC-STR-07, AC-STR-08
 * @contract API-CNT-06
 * @subtask  ST-STR01-002-BE-02
 */


import type { LaidPage } from '../extraction/layout-analysis.policy';
import { detectHeadings } from './heading-hierarchy';
import { associate } from './section-association';

type B = [text: string, type: string, confidence?: number, review?: boolean];
const page = (no: number, blocks: B[]): LaidPage => ({ page: no, width: 612, height: 792, bodySize: 11, columns: 1, blocks: blocks.map(([text, type, confidence, review], i) => ({ id: `p${no}-b${i + 1}`, type, confidence: confidence ?? 0.9, column: 1, review: review ?? false, text, size: type === 'heading' ? 16 : 11, bbox: { x: 72, y: 100 + 30 * i, width: 200, height: 12 }, font: { typeface: 'F', bold: type === 'heading', italic: false, color: '#000000' }, cues: {} })) } as unknown as LaidPage);
const run = (pages: LaidPage[]) => associate(pages, detectHeadings(pages));
const shape = (a: ReturnType<typeof run>) => a.sections.map((s) => [s.heading?.text ?? null, s.items.map((i) => i.text)]);

describe('associate (US-STR01-002)', () => {
  it('puts each paragraph, list, caption and footnote under the heading above it, in the original order (AC-STR-05, AC-STR-06)', () => {
    const a = run([page(1, [['1 One', 'heading'], ['first', 'paragraph'], ['- item', 'list'], ['Figure 1: x', 'caption']]), page(2, [['more one', 'paragraph'], ['2 Two', 'heading'], ['second', 'paragraph'], ['1 note', 'footnote']])]);
    expect(shape(a)).toEqual([['1 One', ['first', '- item', 'Figure 1: x', 'more one']], ['2 Two', ['second', '1 note']]]);
    expect(a.sections.flatMap((s) => s.items.map((i) => i.order))).toEqual([1, 2, 3, 4, 5, 6]);
    expect(a.sections[0].items[3]).toMatchObject({ page: 2, kind: 'paragraph' });
  });
  it('places content before the first heading in an opening section, so no content is left without a section (AC-STR-07)', () => {
    const a = run([page(1, [['preface words', 'paragraph'], ['1 One', 'heading'], ['body', 'paragraph']])]);
    expect(shape(a)).toEqual([[null, ['preface words']], ['1 One', ['body']]]);
    expect(a.sections[0]).toMatchObject({ id: 's0', level: 0, parentId: null });
  });
  it('puts all content of a document with no headings into one opening section', () => {
    const a = run([page(1, [['a', 'paragraph'], ['b', 'paragraph']])]);
    expect(shape(a)).toEqual([[null, ['a', 'b']]]);
    expect(run([])).toMatchObject({ itemCount: 0, sections: [{ id: 's0', items: [] }] });
  });
  it('loses nothing: every content block is in exactly one section', () => {
    const pages = [page(1, [['x', 'paragraph'], ['1 A', 'heading'], ['y', 'list'], ['1.1 B', 'heading'], ['z', 'paragraph'], ['2 C', 'heading']])];
    const a = run(pages);
    expect(a.itemCount).toBe(3);
    expect(a.sections.flatMap((s) => s.items).map((i) => i.id)).toEqual(['p1-b1', 'p1-b3', 'p1-b5']);
  });
  it('leaves page headers, footers and the title out of the content', () => {
    const a = run([page(1, [['Report', 'title'], ['Page 1', 'header'], ['1 A', 'heading'], ['body', 'paragraph'], ['Page 1 of 9', 'footer']])]);
    expect(shape(a)).toEqual([['1 A', ['body']]]);
  });
  it('nests sections by the level of their headings', () => {
    const a = run([page(1, [['1 A', 'heading'], ['1.1 B', 'heading'], ['1.1.1 C', 'heading'], ['2 D', 'heading'], ['2.1 E', 'heading']])]);
    expect(a.sections.map((s) => [s.id, s.level, s.parentId])).toEqual([['s0', 1, null], ['s1', 2, 's0'], ['s2', 3, 's1'], ['s3', 1, null], ['s4', 2, 's3']]);
  });
  it('flags content it cannot place with certainty, with the reason (AC-STR-08)', () => {
    const a = run([page(1, [['1 A', 'heading'], ['sure', 'paragraph', 0.9], ['maybe', 'paragraph', 0.4], ['marked', 'list', 0.9, true]])]);
    expect(a.flagged).toBe(2);
    expect(a.sections[0].items.map((i) => [i.review, i.reason])).toEqual([[false, null], [true, expect.stringMatching(/doubtful.*0\.4/)], [true, expect.stringMatching(/marked/)]]);
  });
});
