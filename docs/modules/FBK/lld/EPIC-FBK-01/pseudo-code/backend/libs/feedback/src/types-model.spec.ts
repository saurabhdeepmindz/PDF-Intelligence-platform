/**
 * @file    types-model.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of the rules of feedback types: the four starting types, a new type, a change, translations and refusals.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/types-model.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-02
 */


import { DEFAULT_TYPES, languageOf, typeChange, typeRequest } from './types-model';

const fields = (r: unknown): string[] => (Array.isArray(r) ? r.map((p: { field: string }) => p.field) : []);

describe('feedback types (AC-FBK-06 to AC-FBK-09)', () => {
  it('starts every tenant with Suggestion, Question, Concern and General Comment', () => {
    expect(DEFAULT_TYPES.map((t) => t.label)).toEqual(['Suggestion', 'Question', 'Concern', 'General Comment']);
  });
  it('takes a new type with a key, a name and names in other languages', () => {
    expect(typeRequest({ key: 'praise', label: ' Praise ', labels: { hi: 'प्रशंसा', 'en-IN': 'Praise' } })).toEqual({ key: 'praise', label: 'Praise', labels: { hi: 'प्रशंसा', 'en-IN': 'Praise' } });
    expect(typeRequest({ key: 'praise', label: 'Praise' })).toEqual({ key: 'praise', label: 'Praise', labels: {} });
  });
  it('refuses a bad key, a bad name, bad translations and a field outside the contract', () => {
    expect(fields(typeRequest({ key: 'Praise', label: 'x' }))).toEqual(['key']);
    expect(fields(typeRequest({ key: 'a', label: '' }))).toEqual(['key', 'label']);
    expect(fields(typeRequest({ key: 'ok_key', label: 'x'.repeat(81) }))).toEqual(['label']);
    expect(fields(typeRequest({ key: 'ok_key', label: 'a\nb' }))).toEqual(['label']);
    expect(fields(typeRequest({ key: 'ok_key', label: 'a\u0000b' }))).toEqual(['label']);
    expect(fields(typeRequest({ key: 'ok_key', label: 'x', labels: 'hi' }))).toEqual(['labels']);
    expect(fields(typeRequest({ key: 'ok_key', label: 'x', labels: { 'HINDI': 'x', hi: '' } }))).toEqual(['labels', 'labels.hi']);
    expect(fields(typeRequest({ key: 'ok_key', label: 'x', tenant_id: 't', '<b>': 1 }))).toEqual(['tenant_id', '?b?']);
    expect(fields(typeRequest([]))).toEqual(['(body)']);
    const many = Object.fromEntries(Array.from({ length: 21 }, (_, i) => [`a${String.fromCharCode(97 + (i % 26))}`, 'x']));
    expect(fields(typeRequest({ key: 'ok_key', label: 'x', labels: many }))).toContain('labels');
  });
  it('takes a change of the name, the translations or retired, and refuses an empty or a wrong one', () => {
    expect(typeChange({ retired: true })).toEqual({ retired: true });
    expect(typeChange({ label: 'New', labels: { fr: 'Nouveau' }, retired: false })).toEqual({ label: 'New', labels: { fr: 'Nouveau' }, retired: false });
    expect(fields(typeChange({}))).toEqual(['(body)']);
    expect(fields(typeChange({ retired: 'yes', label: '' , key: 'x' }))).toEqual(['key', 'label', 'retired']);
    expect(fields(typeChange('x'))).toEqual(['(body)']);
  });
  it('reads a language only when it looks like one', () => {
    expect(languageOf('hi')).toBe('hi');
    expect(languageOf('en-IN')).toBe('en-IN');
    expect(languageOf('hindi')).toBeUndefined();
    expect(languageOf(['hi'])).toBeUndefined();
  });
});
