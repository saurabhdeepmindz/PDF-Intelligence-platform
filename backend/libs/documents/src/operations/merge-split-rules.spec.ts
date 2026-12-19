/**
 * @file    merge-split-rules.spec.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Tests of the merge and split rules. In plain words: how a merge list and a split are checked and how page ranges are read against the page count.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-001
 * @ac       AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-18, API-DOC-19
 * @subtask  ST-OPS01-001-BE-01
 */


import { RequestValidator } from '@pdf/security';
import { checkMerge, checkSplit, partsOf, resolveRanges, unusable } from './merge-split-rules';

const v = new RequestValidator();
const A = '00000000-0000-4000-8000-00000000000a';
const B = '00000000-0000-4000-8000-00000000000b';
const fieldsOf = (run: () => unknown): string[] => { try { run(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };

describe('checkMerge', () => {
  it('takes two or more different documents in the order given, with an optional title', () => {
    expect(checkMerge(v, { document_ids: [B, A], title: 'Joined' })).toEqual({ documentIds: [B, A], title: 'Joined' });
    expect(checkMerge(v, { document_ids: [A.toUpperCase(), B] }).documentIds).toEqual([A, B]);
  });
  it('names every wrong entry', () => {
    expect(fieldsOf(() => checkMerge(v, { document_ids: [A] }))).toEqual(['document_ids']);
    expect(fieldsOf(() => checkMerge(v, { document_ids: [A, A] }))).toEqual(['document_ids[1]']);
    expect(fieldsOf(() => checkMerge(v, { document_ids: [A, "x'; DROP TABLE documents;--", 7] }))).toEqual(['document_ids[1]', 'document_ids[2]']);
    expect(fieldsOf(() => checkMerge(v, { document_ids: 'x' }))).toEqual(['document_ids']);
    expect(fieldsOf(() => checkMerge(v, { document_ids: Array.from({ length: 51 }, (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`) }))).toEqual(['document_ids']);
  });
  it('refuses an unknown field, an empty title and a title with a control character', () => {
    expect(fieldsOf(() => checkMerge(v, { document_ids: [A, B], extra: 1 }))).toEqual(['extra']);
    expect(fieldsOf(() => checkMerge(v, { document_ids: [A, B], title: '' }))).toEqual(['title']);
    expect(fieldsOf(() => checkMerge(v, { document_ids: [A, B], title: 'a\u0000b' }))).toEqual(['title']);
    expect(fieldsOf(() => checkMerge(v, null))).toContain('document_ids');
  });
});

describe('checkSplit', () => {
  it('takes one way of splitting with the one field it needs', () => {
    expect(checkSplit(v, { mode: 'ranges', ranges: ['1-3', '5', '7-'] })).toEqual({ mode: 'ranges', ranges: ['1-3', '5', '7-'] });
    expect(checkSplit(v, { mode: 'every_pages', every_pages: 10 })).toEqual({ mode: 'every_pages', pages: 10 });
    expect(checkSplit(v, { mode: 'max_mb', max_mb: 5 })).toEqual({ mode: 'max_mb', megabytes: 5 });
  });
  it('refuses a missing, extra or wrong field', () => {
    expect(fieldsOf(() => checkSplit(v, {}))).toEqual(['mode']);
    expect(fieldsOf(() => checkSplit(v, { mode: 'ranges' }))).toEqual(['ranges']);
    expect(fieldsOf(() => checkSplit(v, { mode: 'every_pages', every_pages: 2, ranges: ['1'] }))).toEqual(['ranges']);
    expect(fieldsOf(() => checkSplit(v, { mode: 'max_mb', max_mb: 0 }))).toEqual(['max_mb']);
    expect(fieldsOf(() => checkSplit(v, { mode: 'bookmarks' }))).toEqual(['mode']);
    expect(fieldsOf(() => checkSplit(v, { mode: 'ranges', ranges: ['1-', 'a', '3-2x', '', '1--2'] }))).toEqual(['ranges[1]', 'ranges[2]', 'ranges[3]', 'ranges[4]']);
    expect(fieldsOf(() => checkSplit(v, { mode: 'ranges', ranges: [] }))).toEqual(['ranges']);
    expect(fieldsOf(() => checkSplit(v, { mode: 'ranges', ranges: Array(101).fill('1') }))).toEqual(['ranges']);
  });
});

describe('resolveRanges', () => {
  it('reads a page, a range and an open end against the page count', () => {
    expect(resolveRanges(['1-3', '5', '7-'], 9)).toEqual([{ from: 1, to: 3 }, { from: 5, to: 5 }, { from: 7, to: 9 }]);
  });
  it('names each range that falls outside the document or runs backwards', () => {
    expect(fieldsOf(() => resolveRanges(['1-3', '8', '4-2', '0', '2-10'], 9))).toEqual(['ranges[2]', 'ranges[3]', 'ranges[4]']);
  });
  it('cannot check ranges when the page count is not known', () => {
    expect(fieldsOf(() => resolveRanges(['1'], undefined))).toEqual(['ranges']);
  });
});

describe('partsOf and unusable', () => {
  it('counts parts and names why a document cannot be a source', () => {
    expect(partsOf(25, 10)).toBe(3);
    expect(unusable('Completed')).toBeUndefined();
    expect(unusable('Queued')).toBeUndefined();
    expect(unusable('Quarantined')).toMatch(/quarantine/);
    expect(unusable('Failed')).toMatch(/failed/);
    expect(unusable('Uploaded')).toMatch(/not been checked/);
  });
});
