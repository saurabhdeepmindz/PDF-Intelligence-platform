/**
 * @file    redaction-apply.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the rules of applying a redaction. In plain words: which finds are taken out, that the new file holds the mark and none of the text taken out, and that finds which no longer fit are named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/redaction-apply.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-002
 * @ac       AC-RDX-06, AC-RDX-07, AC-RDX-08, AC-RDX-09, AC-RDX-10, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-44, API-DOC-45, API-DOC-46
 * @subtask  ST-RDX01-002-BE-02
 */


import { REDACTED_MARK, chosen, misfits, redactText, redactedPages, redactedPdf, textBlocks } from './redaction-apply';
import type { RedactionItem } from '../repositories/redactions';

const item = (id: string, decision: RedactionItem['decision'], blockId = 'b1', start = 0, end = 3): RedactionItem => ({ id, type: 'pan', page: 1, blockId, start, end, confidence: 0.9, level: 'high', needsReview: false, preview: '***', decision, source: 'detected' });

describe('chosen (AC-RDX-07, AC-RDX-08)', () => {
  const items = [item('a', 'approved'), item('b', 'rejected'), item('c', 'proposed')];
  it('takes out the approved finds only when a review is required', () => {
    const r = chosen(items, true);
    expect(r.apply.map((i) => i.id)).toEqual(['a']);
    expect(r.kept.map((i) => i.id)).toEqual(['b', 'c']);
  });
  it('takes out the proposed finds too when no review is required, and never a rejected one', () => {
    const r = chosen(items, false);
    expect(r.apply.map((i) => i.id)).toEqual(['a', 'c']);
    expect(r.kept.map((i) => i.id)).toEqual(['b']);
  });
});

describe('textBlocks', () => {
  it('gives the heading of each section before its blocks, in the order of the document', () => {
    const b = (blockId: string, text: string, page: number) => ({ blockId, text, page });
    expect(textBlocks([{ heading: b('h1', '1. Fees', 1), blocks: [b('b1', 'one', 1)] }, { heading: null, blocks: [b('b2', 'two', 2)] }]).map((x) => x.blockId)).toEqual(['h1', 'b1', 'b2']);
  });
});

describe('misfits', () => {
  it('names the finds whose block is gone or whose place is outside the text', () => {
    const blocks = [{ blockId: 'b1', text: 'abcdef', page: 1 }];
    expect(misfits(blocks, [item('a', 'approved', 'b1', 0, 6), item('b', 'approved', 'b9'), item('c', 'approved', 'b1', 4, 7), item('d', 'approved', 'b1', 3, 3), item('e', 'approved', 'b1', -1, 2)])).toEqual([1, 2, 3, 4]);
  });
});

describe('redactText (AC-RDX-06)', () => {
  it('puts the mark in place of each place and joins places that touch or overlap', () => {
    expect(redactText('Call 9876543210 now', [{ start: 5, end: 15 }])).toBe(`Call ${REDACTED_MARK} now`);
    expect(redactText('abcdefghij', [{ start: 1, end: 4 }, { start: 3, end: 6 }, { start: 6, end: 7 }, { start: 9, end: 10 }])).toBe(`a${REDACTED_MARK}hi${REDACTED_MARK}`);
    expect(redactText('abc', [])).toBe('abc');
  });
});

describe('redactedPdf (AC-RDX-06, AC-RDX-09)', () => {
  const blocks = [{ blockId: 'b1', text: 'Write to asha@example.org today.', page: 1 }, { blockId: 'b2', text: '   ', page: 1 }, { blockId: 'b3', text: 'PAN ABCPE1234F.', page: 2 }];
  it('writes the pages again with the mark and none of the text taken out', () => {
    const pages = redactedPages(blocks, [{ blockId: 'b1', start: 9, end: 25 }, { blockId: 'b3', start: 4, end: 14 }]);
    expect(pages).toEqual([[`Write to ${REDACTED_MARK} today.`, ''], [`PAN ${REDACTED_MARK}.`, '']]);
    const pdf = redactedPdf(blocks, [{ blockId: 'b1', start: 9, end: 25 }, { blockId: 'b3', start: 4, end: 14 }]);
    expect(pdf.pages).toBe(2);
    const text = pdf.bytes.toString('latin1');
    expect(text.startsWith('%PDF-')).toBe(true);
    expect(text).toContain(REDACTED_MARK);
    expect(text).not.toContain('asha@example.org');
    expect(text).not.toContain('ABCPE1234F');
    expect(text).toContain('Write to');
  });
});
