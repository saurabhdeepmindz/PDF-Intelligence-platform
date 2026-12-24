/**
 * @file    template-model.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the rules of a template. In plain words: the blanks are found, a template and a request that break the rules are refused with the field named, and a blank without data is named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/template/template-model.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-05
 */


import { fill, fillRows, generateRequest, hasStrayBraces, placeholders, templateRequest } from './template-model';
import type { Problem } from './template-model';
import { heading, templatePdf } from './template-pdf';

const ID = '11111111-1111-4111-8111-111111111111';
const fieldsOf = (r: unknown): string[] => (Array.isArray(r) ? (r as Problem[]).map((p) => p.field) : []);

describe('template blanks (US-GEN01-004)', () => {
  it('finds each blank once, in order, and allows spaces inside the braces (AC-GEN-14)', () => {
    expect(placeholders('Dear {{ name }}, your fee is {{fee}}. Thank you {{name}}.')).toEqual(['name', 'fee']);
    expect(placeholders('no blanks here')).toEqual([]);
  });
  it('sees a blank that is not well written', () => {
    expect(hasStrayBraces('a {{ok}} b')).toBe(false);
    expect(hasStrayBraces('a {{1bad}} b')).toBe(true);
    expect(hasStrayBraces('a {{open b')).toBe(true);
    expect(hasStrayBraces('a close}} b')).toBe(true);
  });
  it('fills in one pass: a value that looks like a blank is not filled again', () => {
    expect(fill('Hi {{a}} {{b}}', { a: '{{b}}', b: 'x$&y' })).toBe('Hi {{b}} x$&y');
  });
});

describe('templateRequest (AC-GEN-15, AC-SEC-GEN-02)', () => {
  it('accepts a letter, a certificate and a report', () => {
    for (const kind of ['letter', 'certificate', 'report']) expect(templateRequest({ name: ' N ', kind, body: 'Hello {{x}}', description: 'd' })).toEqual({ name: 'N', kind, body: 'Hello {{x}}', description: 'd' });
  });
  it('names every problem and refuses a field outside the contract', () => {
    expect(fieldsOf(templateRequest({ name: '', kind: 'poster', body: '', description: 5, extra: 1 })).sort()).toEqual(['body', 'description', 'extra', 'kind', 'name']);
    expect(fieldsOf(templateRequest('x'))).toEqual(['(body)']);
    expect(fieldsOf(templateRequest({ name: 'n', kind: 'letter', body: 'a {{ bad name }}' }))).toEqual(['body']);
    expect(fieldsOf(templateRequest({ name: 'n', kind: 'letter', body: 'a\u0000b' }))).toEqual(['body']);
    expect(fieldsOf(templateRequest({ name: 'n'.repeat(121), kind: 'letter', body: 'x'.repeat(20001) }))).toEqual(['name', 'body']);
  });
});

describe('generateRequest (AC-GEN-14, AC-GEN-17, AC-SEC-GEN-02)', () => {
  it('reads one document (data) or many (rows)', () => {
    expect(generateRequest({ template_id: ID.toUpperCase(), data: { a: 1 }, title: ' T ' })).toEqual({ templateId: ID, rows: [{ a: 1 }], many: false, title: 'T' });
    expect(generateRequest({ template_id: ID, rows: [{ a: 1 }, { a: 2 }], metadata: { k: 'v' } })).toEqual({ templateId: ID, rows: [{ a: 1 }, { a: 2 }], many: true, metadata: { k: 'v' } });
  });
  it('refuses both, neither, too many rows, a bad identifier and unknown fields', () => {
    expect(fieldsOf(generateRequest({ template_id: ID }))).toEqual(['data']);
    expect(fieldsOf(generateRequest({ template_id: ID, data: {}, rows: [{}] }))).toEqual(['data']);
    expect(fieldsOf(generateRequest({ template_id: ID, rows: Array.from({ length: 101 }, () => ({})) }))).toEqual(['rows']);
    expect(fieldsOf(generateRequest({ template_id: ID, rows: [] }))).toEqual(['rows']);
    expect(fieldsOf(generateRequest({ template_id: ID, rows: [1] }))).toEqual(['rows']);
    expect(fieldsOf(generateRequest({ template_id: 'x', data: [] , title: '', metadata: 1, other: 1 })).sort()).toEqual(['data', 'metadata', 'other', 'template_id', 'title']);
    expect(fieldsOf(generateRequest(null))).toEqual(['(body)']);
  });
});

describe('fillRows (AC-GEN-18)', () => {
  it('turns numbers and booleans into text', () => {
    expect(fillRows(['a', 'b'], [{ a: 5, b: true }], false)).toEqual({ problems: [], values: [{ a: '5', b: 'true' }] });
  });
  it('names each missing blank with its place, for one document and for rows', () => {
    expect(fillRows(['a', 'b'], [{ a: 'x' }], false).problems).toEqual([{ field: 'data.b', problem: 'is missing' }]);
    expect(fillRows(['a', 'b'], [{ a: 'x', b: 'y' }, { a: ' ', b: null }], true).problems).toEqual([{ field: 'rows[1].a', problem: 'is missing' }, { field: 'rows[1].b', problem: 'is missing' }]);
  });
  it('refuses a name that is no blank, a value of the wrong kind and a long value', () => {
    const r = fillRows(['a'], [{ a: { x: 1 }, zz: 1 }, { a: 'x'.repeat(2001) }, { a: Infinity }], true).problems;
    expect(r.map((p) => `${p.field}: ${p.problem}`)).toEqual(['rows[0].zz: is not a blank of the template', 'rows[0].a: must be text, a number or true or false', 'rows[1].a: is longer than 2000 characters', 'rows[2].a: must be text, a number or true or false']);
  });
  it('refuses a value that holds control characters but keeps a line break and a tab', () => {
    const r = fillRows(['a'], [{ a: 'x\u0000y' }, { a: 'x\u001by' }, { a: 'line\nnext\ttab' }], true);
    expect(r.problems).toEqual([{ field: 'rows[0].a', problem: 'must not hold control characters' }, { field: 'rows[1].a', problem: 'must not hold control characters' }]);
    expect(r.values[2]).toEqual({ a: 'line\nnext\ttab' });
  });
  it('does not read a name from the prototype and cuts a very long list of problems', () => {
    expect(fillRows(['constructor'], [{}], false).problems).toEqual([{ field: 'data.constructor', problem: 'is missing' }]);
    expect(fillRows(['a'], Array.from({ length: 100 }, () => ({})), true).problems).toHaveLength(50);
  });
});

describe('templatePdf (AC-GEN-14, AC-GEN-15)', () => {
  it('gives each kind its heading', () => {
    expect(heading('letter', 'Offer')).toEqual([]);
    expect(heading('certificate', 'Fee')).toEqual(['FEE', '===', '']);
    expect(heading('report', 'Term')).toEqual(['Term', '----', '']);
  });
  it('writes a PDF with the filled text and no blank left', () => {
    const { bytes, pages } = templatePdf('certificate', 'Merit', 'This is to certify that {{who}} passed.\nLine two', { who: 'Asha Rao' });
    const text = bytes.toString('latin1');
    expect(text.startsWith('%PDF-')).toBe(true);
    expect(pages).toBe(1);
    expect(text).toContain('MERIT');
    expect(text).toContain('Asha Rao passed.');
    expect(text).not.toContain('{{');
  });
  it('makes more pages for a long text', () => {
    expect(templatePdf('report', 'R', Array.from({ length: 200 }, (_, i) => `line ${i}`).join('\n'), {}).pages).toBeGreaterThan(2);
  });
});
