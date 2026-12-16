/**
 * @file    metadata-rules.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the change rules. In plain words: only known fields, a null clears an optional one, metadata is merged key by key and stays within its limits.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-006
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-08
 * @subtask  ST-ING01-006-BE-02
 */


import { MAX_METADATA_ENTRIES } from './document-rules';
import { checkUpdate } from './metadata-rules';

const problems = (run: () => unknown): string[] => { try { run(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };

describe('checkUpdate', () => {
  it('returns the change and the names of the fields it touches', () => {
    const r = checkUpdate({ title: 'New', description: null, external_ref: 'PO-9', owner: 'Finance', tags: ['a'] }, {});
    expect(r.patch).toEqual({ title: 'New', description: null, externalRef: 'PO-9', owner: 'Finance', tags: ['a'] });
    expect(r.changed).toEqual(['title', 'description', 'external_ref', 'owner', 'tags']);
  });
  it('merges metadata key by key and removes a key set to null', () => {
    const r = checkUpdate({ metadata: { b: 2, a: null, c: 'x' } }, { a: 1, keep: true });
    expect(r.patch.metadata).toEqual({ keep: true, b: 2, c: 'x' });
  });
  it('refuses a body with nothing to change, unknown fields, and a title that is empty or null', () => {
    expect(problems(() => checkUpdate({}, {}))).toEqual(['(body)']);
    expect(problems(() => checkUpdate([], {}))).toEqual(['(body)']);
    expect(problems(() => checkUpdate({ status: 'Completed', id: 'x' }, {}))).toEqual(['status', 'id']);
    expect(problems(() => checkUpdate({ title: '' }, {}))).toEqual(['title']);
    expect(problems(() => checkUpdate({ title: null }, {}))).toEqual(['title']);
    expect(problems(() => checkUpdate({ owner: 'x'.repeat(101) }, {}))).toEqual(['owner']);
  });
  it('refuses bad tags and bad metadata values, naming each field', () => {
    expect(problems(() => checkUpdate({ tags: ['<x>'] }, {}))).toEqual(['tags[0]']);
    expect(problems(() => checkUpdate({ metadata: { a: { b: 1 } } }, {}))).toEqual(['metadata.a']);
    expect(problems(() => checkUpdate({ metadata: [1] }, {}))).toEqual(['metadata']);
  });
  it('refuses a change that would leave more entries than allowed', () => {
    const current = Object.fromEntries(Array.from({ length: MAX_METADATA_ENTRIES }, (_, i) => [`k${i}`, 'v']));
    expect(problems(() => checkUpdate({ metadata: { extra: 'v' } }, current))).toEqual(['metadata']);
    expect(checkUpdate({ metadata: { extra: 'v', k0: null } }, current).patch.metadata).toHaveProperty('extra');
  });
});
