/**
 * @file    form-reader.spec.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Tests of the form reader. In plain words: fields of every kind are read with name, type, value, flags, choices, page and place; groups give dotted names; empty fields are listed as empty; password values and signatures are not given; an XFA form is read from its template and data; a file with no form says so.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-RCH01-003
 * @ac       AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13
 * @contract API-CNT-05
 * @subtask  ST-RCH01-003-BE-02
 */


import { buildFormPdf } from '../testing/form-pdf-builder';
import type { FieldSpec } from '../testing/form-pdf-builder';
import { readForm, shallow } from './form-reader';

const read = (fields: FieldSpec[], extra = {}) => readForm(buildFormPdf({ fields, ...extra }));
const by = (r: ReturnType<typeof readForm>, name: string) => r.fields.find((f) => f.name === name);

describe('readForm: AcroForm (US-RCH01-003)', () => {
  it('reads text fields with name, value, flags, length, page and place (AC-RCH-10, AC-RCH-11)', () => {
    const r = read([{ name: 'full_name', value: 'Asha Rao', required: true, maxLen: 40, rect: [72, 700, 272, 720] }, { name: 'notes', value: 'a\nb', multiline: true, readOnly: true, dv: 'none' }]);
    expect(r).toMatchObject({ type: 'acroform', problems: [] });
    expect(by(r, 'full_name')).toMatchObject({ id: 'f1', kind: 'acroform', type: 'text', value: 'Asha Rao', values: ['Asha Rao'], empty: false, required: true, readOnly: false, maxLength: 40, page: 1, bbox: { x: 72, y: 72, width: 200, height: 20 } });
    expect(by(r, 'notes')).toMatchObject({ multiline: true, readOnly: true, defaultValue: 'none' });
  });
  it('lists a field left empty as empty and does not leave it out (AC-RCH-12)', () => {
    const r = read([{ name: 'a' }, { name: 'b', value: '' }, { name: 'c', value: 'x' }]);
    expect(r.fields.map((f) => [f.name, f.value, f.empty])).toEqual([['a', null, true], ['b', null, true], ['c', 'x', false]]);
  });
  it('reads check boxes and radio groups with their state and choices', () => {
    const r = read([{ name: 'agree', type: 'checkbox', checked: true }, { name: 'later', type: 'checkbox' }, { name: 'size', type: 'radio', options: ['small', 'large'], value: 'large' }, { name: 'none', type: 'radio', options: ['x', 'y'] }]);
    expect(by(r, 'agree')).toMatchObject({ type: 'checkbox', checked: true, value: 'Yes', empty: false, options: [{ value: 'Yes', label: 'Yes' }] });
    expect(by(r, 'later')).toMatchObject({ checked: false, value: null, empty: true });
    expect(by(r, 'size')).toMatchObject({ type: 'radio', value: 'large', checked: true, options: [{ value: 'small', label: 'small' }, { value: 'large', label: 'large' }] });
    expect(by(r, 'none')).toMatchObject({ empty: true, checked: false });
    expect(r.fields).toHaveLength(4);
  });
  it('reads choice and list fields with their options, and several selected values', () => {
    const r = read([{ name: 'city', type: 'choice', options: [['d', 'Delhi'], ['m', 'Mumbai']], value: 'm' }, { name: 'tags', type: 'list', options: ['a', 'b', 'c'], values: ['a', 'c'] }]);
    expect(by(r, 'city')).toMatchObject({ type: 'choice', value: 'm', options: [{ value: 'd', label: 'Delhi' }, { value: 'm', label: 'Mumbai' }] });
    expect(by(r, 'tags')).toMatchObject({ type: 'list', value: 'a, c', values: ['a', 'c'], options: [{ value: 'a', label: 'a' }, { value: 'b', label: 'b' }, { value: 'c', label: 'c' }] });
  });
  it('joins the names of groups with dots and keeps the page of each field', () => {
    const r = read([{ name: 'street', parents: ['address'], value: 'MG Road' }, { name: 'city', parents: ['address'], value: 'Pune', page: 2 }, { name: 'zip', parents: ['address', 'post'], value: '4110' }], { pages: 2 });
    expect(r.fields.map((f) => [f.name, f.page])).toEqual([['address.street', 1], ['address.city', 2], ['address.post.zip', 1]]);
  });
  it('does not give a password value or the bytes of a signature, and says whether it is signed', () => {
    const r = read([{ name: 'pin', type: 'password', value: 'secret-1234' }, { name: 'sig', type: 'signature', checked: true }, { name: 'unsigned', type: 'signature' }, { name: 'go', type: 'button' }]);
    expect(by(r, 'pin')).toMatchObject({ value: null, values: [], protectedValue: true, empty: false });
    expect(JSON.stringify(r)).not.toContain('secret-1234');
    expect(by(r, 'sig')).toMatchObject({ type: 'signature', signed: true, value: null, empty: false });
    expect(by(r, 'unsigned')).toMatchObject({ signed: false, empty: true });
    expect(by(r, 'go')).toMatchObject({ type: 'button', value: null });
  });
  it('reads text written as hexadecimal UTF-16, and says when there is no form at all (AC-RCH-13)', () => {
    expect(by(read([{ name: 'h', value: 'नमस्ते', hex: true }]), 'h')?.value).toBe('नमस्ते');
    expect(readForm(buildFormPdf({ fields: [{ name: 'x' }], noForm: true }))).toEqual({ type: 'none', fields: [], problems: [] });
  });
  it('blanks the dictionaries inside a field so that its own keys are read', () => {
    expect(shallow('<< /T (a) /MK << /CA (x) /V (no) << /Deep 1 >> >> /V (yes) >>')).toBe('<< /T (a) /MK <<>> /V (yes) >>');
  });
});

describe('readForm: XFA', () => {
  const template = '<template><subform name="form1"><field name="applicant"><ui><textEdit/></ui><validate nullTest="error"/></field><field name="agree"><ui><checkButton/></ui></field><field name="mode"><ui><choiceList/></ui><items><item>cash</item><item>card</item></items></field><field name="sign"><ui><signature/></ui></field><field name="pwd"><ui><passwordEdit/></ui></field></subform></template>';
  const datasets = '<xfa:datasets xmlns:xfa="http://www.xfa.org/schema/xfa-data/1.0/"><xfa:data><form1><applicant>Ravi &amp; Co</applicant><agree>1</agree><mode></mode><pwd>hunter2</pwd></form1></xfa:data></xfa:datasets>';
  it('reads the fields of an XFA form from its template and data, without running anything (AC-RCH-10, AC-RCH-11)', () => {
    const r = readForm(buildFormPdf({ xfa: { template, datasets }, flate: true }));
    expect(r.type).toBe('xfa');
    expect(r.fields.map((f) => [f.name, f.type, f.value, f.empty])).toEqual([['applicant', 'text', 'Ravi & Co', false], ['agree', 'checkbox', '1', false], ['mode', 'choice', null, true], ['sign', 'signature', null, true], ['pwd', 'text', null, false]]);
    expect(by(r, 'applicant')).toMatchObject({ kind: 'xfa', required: true });
    expect(by(r, 'agree')?.checked).toBe(true);
    expect(by(r, 'mode')?.options).toEqual([{ value: 'cash', label: 'cash' }, { value: 'card', label: 'card' }]);
    expect(by(r, 'pwd')).toMatchObject({ protectedValue: true, value: null });
    expect(JSON.stringify(r)).not.toContain('hunter2');
  });
  it('reads a form that has both kinds, numbering the fields on', () => {
    const r = readForm(buildFormPdf({ fields: [{ name: 'a', value: '1' }], xfa: { template, datasets } }));
    expect(r.type).toBe('acroform+xfa');
    expect(r.fields[1].id).toBe('f2');
  });
});
