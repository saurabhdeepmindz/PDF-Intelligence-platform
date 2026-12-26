/**
 * @file    feedback-model.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of the rules of one piece of feedback: the request, the length limit, and every kind of place checked against the text of a document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/feedback-model.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-002
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-01
 * @subtask  ST-FBK01-002-BE-05
 */


import { MAX_BODY, MAX_QUOTE, feedbackRequest, placeOf } from './feedback-model';
import type { DocumentText } from './feedback-model';

const DOC = '11111111-1111-4111-8111-111111111111';
const fields = (r: unknown): string[] => (Array.isArray(r) ? r.map((p: { field: string }) => p.field) : []);
const text: DocumentText = {
  sections: [{ id: 's1', parentId: null }, { id: 's1.1', parentId: 's1' }],
  blocks: [{ blockId: 'b1', sectionId: 's1', page: 1, text: 'The fee is paid in April.' }, { blockId: 'b2', sectionId: 's1.1', page: 2, text: 'Late fees apply.' }],
};

describe('feedbackRequest (AC-FBK-01, AC-FBK-04)', () => {
  it('takes feedback on a whole document, a section or a selected text', () => {
    expect(feedbackRequest({ document_id: DOC.toUpperCase(), body: ' Please clarify. ' })).toEqual({ documentId: DOC, body: 'Please clarify.', anchor: {} });
    expect(feedbackRequest({ document_id: DOC, type: 'question', body: 'Why?', anchor: { section_id: 's1' } })).toMatchObject({ type: 'question', anchor: { sectionId: 's1' } });
    expect(feedbackRequest({ document_id: DOC, body: 'x', anchor: { block_id: 'b1', start: 4, end: 7, quote: 'fee' } })).toMatchObject({ anchor: { blockId: 'b1', start: 4, end: 7, quote: 'fee' } });
  });
  it('refuses empty feedback and feedback above the limit', () => {
    expect(fields(feedbackRequest({ document_id: DOC, body: '' }))).toEqual(['body']);
    expect(fields(feedbackRequest({ document_id: DOC, body: '   ' }))).toEqual(['body']);
    expect(fields(feedbackRequest({ document_id: DOC, body: 'x'.repeat(MAX_BODY + 1) }))).toEqual(['body']);
    expect(feedbackRequest({ document_id: DOC, body: 'x'.repeat(MAX_BODY) })).toMatchObject({ documentId: DOC });
    expect(fields(feedbackRequest({ document_id: DOC, body: 'a\u0000b' }))).toEqual(['body']);
    expect(feedbackRequest({ document_id: DOC, body: 'line\nnext\tdone' })).toMatchObject({ documentId: DOC });
  });
  it('refuses a bad document, type, field outside the contract and a half-given text place', () => {
    expect(fields(feedbackRequest({ body: 'x' }))).toEqual(['document_id']);
    expect(fields(feedbackRequest({ document_id: 'x', body: 'x', type: 'Bad Type', tenant_id: 't' }))).toEqual(['tenant_id', 'document_id', 'type']);
    expect(fields(feedbackRequest({ document_id: DOC, body: 'x', anchor: 'b1' }))).toEqual(['anchor']);
    expect(fields(feedbackRequest({ document_id: DOC, body: 'x', anchor: { block_id: 'b1' } }))).toEqual(['anchor']);
    expect(fields(feedbackRequest({ document_id: DOC, body: 'x', anchor: { start: 1, end: 3 } }))).toEqual(['anchor']);
    expect(fields(feedbackRequest({ document_id: DOC, body: 'x', anchor: { block_id: 'b1', start: 5, end: 5 } }))).toEqual(['anchor.end']);
    expect(fields(feedbackRequest({ document_id: DOC, body: 'x', anchor: { block_id: 'b1', start: -1, end: 5, colour: 'red' } }))).toEqual(['anchor.colour', 'anchor.start', 'anchor']);
    expect(fields(feedbackRequest({ document_id: DOC, body: 'x', anchor: { section_id: '../x' } }))).toEqual(['anchor.section_id']);
    expect(fields(feedbackRequest({ document_id: DOC, body: 'x', anchor: { block_id: 'b1', start: 0, end: 2, quote: 'q'.repeat(MAX_QUOTE + 1) } }))).toEqual(['anchor.quote']);
    expect(fields(feedbackRequest([]))).toEqual(['(body)']);
  });
});

describe('placeOf (AC-FBK-01, AC-FBK-02)', () => {
  it('says document, section, subsection or text', () => {
    expect(placeOf({}, text)).toMatchObject({ kind: 'document', sectionId: null, quote: null });
    expect(placeOf({ sectionId: 's1' }, text)).toMatchObject({ kind: 'section', sectionId: 's1' });
    expect(placeOf({ sectionId: 's1.1' }, text)).toMatchObject({ kind: 'subsection', sectionId: 's1.1' });
  });
  it('keeps the exact selected text with its place and finds its section and page', () => {
    expect(placeOf({ blockId: 'b2', start: 0, end: 9 }, text)).toEqual({ kind: 'text', sectionId: 's1.1', blockId: 'b2', start: 0, end: 9, quote: 'Late fees', page: 2 });
    expect(placeOf({ blockId: 'b1', start: 4, end: 7, quote: 'fee', sectionId: 's1' }, text)).toMatchObject({ quote: 'fee', page: 1 });
  });
  it('refuses a section or block that is not in the document and a place that does not fit the text', () => {
    expect(fields(placeOf({ sectionId: 'nope' }, text))).toEqual(['anchor.section_id']);
    expect(fields(placeOf({ blockId: 'nope', start: 0, end: 1 }, text))).toEqual(['anchor.block_id']);
    expect(fields(placeOf({ blockId: 'b2', start: 0, end: 99 }, text))).toEqual(['anchor.end']);
    expect(fields(placeOf({ blockId: 'b1', start: 4, end: 7, quote: 'cost' }, text))).toEqual(['anchor.quote']);
    expect(fields(placeOf({ blockId: 'b1', start: 4, end: 7, sectionId: 's1.1' }, text))).toEqual(['anchor.section_id']);
    const long = { sections: [{ id: 's', parentId: null }], blocks: [{ blockId: 'big', sectionId: 's', page: 1, text: 'a'.repeat(MAX_QUOTE + 10) }] };
    expect(fields(placeOf({ blockId: 'big', start: 0, end: MAX_QUOTE + 1 }, long))).toEqual(['anchor.end']);
    expect(placeOf({ blockId: 'big', start: 0, end: MAX_QUOTE }, long)).toMatchObject({ kind: 'text' });
  });
});
