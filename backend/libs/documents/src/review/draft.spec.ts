/**
 * @file    draft.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the working draft of a review: the sections become nodes with number, title, text and source, the machine output is kept beside them, and what is doubtful is flagged.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-001
 * @ac       AC-REV-01, AC-REV-02
 * @contract API-REV-02
 * @subtask  ST-REV01-001-BE-05
 */



import type { CanonicalDocument, CanonicalSection } from '../structuring/canonical-output';
import { draftOf, MAX_NODES } from './draft';

const BOX = { x: 72, y: 100, width: 200, height: 20 };
const block = (id: string, text: string, extra: Partial<CanonicalSection['blocks'][number]> = {}) => ({ blockId: id, type: 'paragraph', text, page: 1, bbox: BOX, order: 1, confidence: 0.95, needsReview: false, reason: null, ...extra });
const section = (id: string, parentId: string | null, title: string | null, printed: string | null, confidence: number, blocks = [block(`${id}b1`, `Text of ${id}`)], heading = true): CanonicalSection => ({
  sectionId: id, parentId, level: parentId ? 2 : 1, confidence, number: printed ? { printed, label: printed, keyword: null } : null, title,
  heading: heading ? { blockId: `${id}h`, text: title ?? '', page: 2, bbox: { x: 1, y: 2, width: 3, height: 4 }, source: 'size', origin: 'rules' as never, confidence } : null, blocks, children: [],
});
const doc = (sections: CanonicalSection[]): CanonicalDocument => ({ schemaVersion: '1.0', document: { id: 'd', version: 1, title: 'T', pageCount: 3 }, notes: [], sections, observations: [], processing: { ai: {} as never, chunks: {} as never, flagBelow: 0.8, flagged: 0, typeProfile: null, learned: [] } });

describe('draftOf (US-REV01-001)', () => {
  it('turns each section into a node with number, title, text and source, in reading order (AC-REV-01)', () => {
    const { nodes, summary } = draftOf(doc([section('s1', null, 'Fees', '1', 0.99), section('s2', 's1', 'Late fee', '1.1', 0.97, [block('a', 'Five percent.'), block('b', 'Due monthly.')])]), 0.8);
    expect(nodes.map((n) => [n.id, n.parentId, n.level, n.order, n.number, n.title])).toEqual([['s1', null, 1, 1, '1', 'Fees'], ['s2', 's1', 2, 2, '1.1', 'Late fee']]);
    expect(nodes[1].text).toBe('Five percent.\nDue monthly.');
    expect(nodes[0].source).toEqual({ page: 2, bbox: { x: 1, y: 2, width: 3, height: 4 } });
    expect(summary).toMatchObject({ nodes: 2, flagged: 0, minConfidence: 0.97, reviewRequired: false, reason: null, threshold: 0.8 });
  });
  it('keeps the machine output beside the node and starts unedited and not removed', () => {
    const [n] = draftOf(doc([section('s1', null, 'Fees', '1', 0.99)]), 0.8).nodes;
    expect(n.original).toEqual({ number: '1', title: 'Fees', text: 'Text of s1' });
    expect(n).toMatchObject({ edited: false, removed: false });
  });
  it('flags a section below the threshold and a section with a doubtful block, with the reason', () => {
    const { nodes, summary } = draftOf(doc([section('s1', null, 'Fees', '1', 0.5), section('s2', null, 'Terms', '2', 0.99, [block('x', 'Blur', { needsReview: true, reason: 'the text is hard to read' })]), section('s3', null, 'Ok', '3', 0.99)]), 0.8);
    expect(nodes.map((n) => n.needsReview)).toEqual([true, true, false]);
    expect(nodes[0].reason).toMatch(/not sure of this heading/);
    expect(nodes[1].reason).toBe('the text is hard to read');
    expect(summary).toMatchObject({ flagged: 2, minConfidence: 0.5, reviewRequired: true, reason: '2 of 3 sections are doubtful' });
  });
  it('shows a section with no known region as such and does not invent one (AC-REV-02)', () => {
    const [n] = draftOf(doc([section('s1', null, null, null, 0.99, [], false)]), 0.8).nodes;
    expect(n.source).toBeNull();
    expect(n.title).toBeNull();
  });
  it('gives no source for a region that is not a real place of the file, instead of a wrong one (US-REV01-007, AC-REV-32)', () => {
    const outside = block('a', 'x', { page: 9 });
    const flat = block('b', 'y', { bbox: { x: 1, y: 2, width: 0, height: 5 } });
    const nodes = draftOf(doc([section('s1', null, null, null, 0.99, [outside], false), section('s2', null, null, null, 0.99, [flat], false)]), 0.8).nodes;
    expect(nodes.map((n) => n.source)).toEqual([null, null]);
  });
  it('uses the first block as the source when the section has no heading', () => {
    const [n] = draftOf(doc([section('s1', null, null, null, 0.99, [block('a', 'Opening text')], false)]), 0.8).nodes;
    expect(n.source).toEqual({ page: 1, bbox: BOX });
  });
  it('cuts a document with too many sections and handles an empty one', () => {
    const many = Array.from({ length: MAX_NODES + 5 }, (_, i) => section(`s${i}`, null, 't', null, 1));
    expect(draftOf(doc(many), 0.8).nodes).toHaveLength(MAX_NODES);
    expect(draftOf(doc([]), 0.8)).toEqual({ nodes: [], summary: { nodes: 0, flagged: 0, minConfidence: null, reviewRequired: false, reason: null, threshold: 0.8 } });
  });
});
