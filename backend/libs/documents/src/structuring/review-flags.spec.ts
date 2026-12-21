/**
 * @file    review-flags.spec.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Tests of confidence and ambiguity flags. In plain words: a score for every node, flags that say what is unclear with page and place, the tenant score as threshold, numbering and validation flags, and the many-flags rule that sends the document to review.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-008
 * @ac       AC-STR-29, AC-STR-30, AC-STR-31, AC-STR-32
 * @contract API-CNT-06
 * @subtask  ST-STR01-008-BE-02
 */


import { buildCanonical } from './canonical-output';
import type { CanonicalDocument } from './canonical-output';
import { detectHeadings } from './heading-hierarchy';
import { numberingOf } from './numbering';
import { MANY_FLAGS, reviewOf } from './review-flags';
import { associate } from './section-association';
import { laid } from '../testing/laid-pages';
import type { Spec } from '../testing/laid-pages';

const OK = { status: 'valid' as const, attempts: 1, checks: [], reason: null };
const make = (blocks: Spec[], below = 0.6): CanonicalDocument => {
  const pages = [laid(1, blocks)];
  const found = detectHeadings(pages);
  return buildCanonical({ documentId: 'd', version: 1, pageCount: 1, fallbackTitle: null, found, association: associate(pages, found, below), numbering: numberingOf(found.headings), ai: { model: null, asked: 0, changed: 0, skipped: 0, limit: 20, failed: null }, chunks: { chunks: 1, retried: 0, failures: [] }, flagBelow: below });
};
const GOOD: Spec[] = [['1 A', 'heading', 0.9], ['text one', 'paragraph'], ['2 B', 'heading', 0.9], ['text two', 'paragraph'], ['text three', 'paragraph'], ['text four', 'paragraph']];

describe('reviewOf (US-STR01-008)', () => {
  it('gives every node a confidence score: that of its heading, and 1 for the opening section (AC-STR-29)', () => {
    const d = make([['preface', 'paragraph'], ['Alpha', 'heading', 0.8], ['x', 'paragraph', 0.7]]);
    expect(d.sections.map((s) => s.confidence)).toEqual([1, 0.8]);
    expect(d.sections[1].blocks[0].confidence).toBe(0.7);
  });
  it('flags nothing in a clear document, and does not ask for review', () => {
    const r = reviewOf(make(GOOD), OK, 0.6);
    expect(r).toMatchObject({ required: false, reason: null, flagCount: 0, nodeCount: 6, truncated: false, flags: [] });
  });
  it('flags an unclear heading and unclear content, each with what is unclear, its page and place (AC-STR-30, AC-STR-31)', () => {
    const r = reviewOf(make([['Alpha', 'heading', 0.5], ['sure', 'paragraph'], ['maybe', 'paragraph', 0.4], ['more', 'paragraph'], ['more2', 'paragraph']]), OK, 0.6);
    expect(r.flags.map((f) => [f.flagId, f.kind, f.nodeId, f.page, f.confidence])).toEqual([['f1', 'heading', 's0', 1, 0.5], ['f2', 'content', 'p1-b3', 1, 0.4]]);
    expect(r.flags[0].what).toMatch(/unclear whether "Alpha" is a heading of level 1 \(confidence 0.5, below 0.6\)/);
    expect(r.flags[1].what).toMatch(/unclear that this paragraph belongs in section s0: .*doubtful/);
    expect(r.flags.every((f) => f.bbox && f.bbox.width > 0)).toBe(true);
  });
  it('uses the score of the tenant as the threshold (AC-STR-32)', () => {
    const blocks: Spec[] = [['Alpha', 'heading', 0.7], ['t', 'paragraph', 0.7]];
    expect(reviewOf(make(blocks, 0.6), OK, 0.6).flagCount).toBe(0);
    const strict = reviewOf(make(blocks, 0.9), OK, 0.9);
    expect(strict).toMatchObject({ threshold: 0.9, flagCount: 2 });
    expect(reviewOf(make(blocks, 0), OK, 0).flagCount).toBe(0);
  });
  it('flags a gap or repeat in the numbering at the heading it is found at', () => {
    const r = reviewOf(make([['1 A', 'heading', 0.9], ['t', 'paragraph'], ['3 C', 'heading', 0.9], ['t2', 'paragraph']]), OK, 0.6);
    expect(r.flags).toMatchObject([{ kind: 'numbering', nodeId: 'p1-b3', page: 1, what: expect.stringMatching(/not continuous.*expected 2/) }]);
    expect(r.required).toBe(false);
  });
  it('sends the document to review when many nodes are flagged', () => {
    const r = reviewOf(make([['1 A', 'heading', 0.9], ...Array.from({ length: MANY_FLAGS + 1 }, (_, i): Spec => [`unsure ${i}`, 'paragraph', 0.3]), ['fine', 'paragraph']]), OK, 0.6);
    expect(r.required).toBe(true);
    expect(r.reason).toMatch(/4 of 6 nodes are flagged as unclear \(more than 25 percent\)/);
  });
  it('does not send a small number of flags to review', () => {
    expect(reviewOf(make([...GOOD.slice(0, 5), ['unsure', 'paragraph', 0.3]]), OK, 0.6).required).toBe(false);
  });
  it('sends the document to review when it failed its checks, and says why', () => {
    const r = reviewOf(make(GOOD), { status: 'needs_review', attempts: 3, checks: [], reason: 'failed after 3 attempt(s)' }, 0.6);
    expect(r).toMatchObject({ required: true, reason: 'failed after 3 attempt(s)' });
    expect(r.flags).toMatchObject([{ kind: 'validation', nodeId: null, page: null, what: 'failed after 3 attempt(s)' }]);
  });
});
