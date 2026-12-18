/**
 * @file    duplicate-rules.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the duplicate rules. In plain words: each tenant choice gives its own result and a refusal names the existing document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-008
 * @ac       AC-ING-33, AC-ING-34, AC-ING-35, AC-ING-36, AC-ING-37, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract none
 * @subtask  ST-ING01-008-BE-01
 */


import { decideDuplicate, groupOf } from './duplicate-rules';

const FIRST = { id: 'doc-1' };

describe('decideDuplicate', () => {
  it('does nothing when no identical document exists, whatever the choice', () => {
    for (const p of ['allow', 'refuse', 'new_version', 'link'] as const) expect(decideDuplicate(p, undefined, 1)).toEqual({ kind: 'none' });
  });
  it('allow keeps the upload and names the first document', () => {
    expect(decideDuplicate('allow', FIRST, 1)).toEqual({ kind: 'allow', duplicateOf: 'doc-1' });
  });
  it('refuse stops the upload and the answer carries the number of the existing document', () => {
    expect(() => decideDuplicate('refuse', FIRST, 1)).toThrow('DUPLICATE_DOCUMENT');
    try { decideDuplicate('refuse', FIRST, 1); } catch (e) { expect((e as { hint: string }).hint).toContain('doc-1'); }
  });
  it('new_version numbers the version after the latest of the group and points at the first document', () => {
    expect(decideDuplicate('new_version', FIRST, 1)).toEqual({ kind: 'version', duplicateOf: 'doc-1', originalId: 'doc-1', version: 2 });
    expect(decideDuplicate('new_version', { id: 'doc-2', originalId: 'doc-1' }, 3)).toMatchObject({ originalId: 'doc-1', version: 4 });
  });
  it('link points the upload at the existing document', () => {
    expect(decideDuplicate('link', FIRST, 1)).toEqual({ kind: 'link', duplicateOf: 'doc-1', existing: FIRST });
  });
  it('the group of a version is its first document', () => {
    expect(groupOf({ id: 'b', originalId: 'a' })).toBe('a');
    expect(groupOf({ id: 'a' })).toBe('a');
  });
});
