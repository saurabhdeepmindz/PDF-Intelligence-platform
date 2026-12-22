/**
 * @file    xfa-reader.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * XFA forms. In plain words: an XFA form keeps its fields in a template and their values in a data part (both XML); this reads the field names, types and values from them without running anything the form contains.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/forms/xfa-reader.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-003
 * @ac       AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13
 * @contract API-CNT-05
 * @subtask  ST-RCH01-003-BE-02
 */


import { decoded, refs, value } from '../extraction/pdf-objects';
import type { PdfObject } from '../extraction/pdf-objects';
import type { FieldType, FormField } from './form-model';

const UI: Array<[RegExp, FieldType]> = [[/<checkButton\b/, 'checkbox'], [/<choiceList\b/, 'choice'], [/<dateTimeEdit\b/, 'date'], [/<numericEdit\b/, 'number'], [/<signature\b/, 'signature'], [/<button\b/, 'button'], [/<textEdit\b/, 'text'], [/<passwordEdit\b/, 'text']];
const unxml = (s: string): string => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n))).replace(/&amp;/g, '&');

/** The XML parts of the form by name (template, datasets ...), as text; empty when the file has none. */
export function xfaParts(objects: Map<number, PdfObject>, acroForm: string): Map<string, string> {
  const out = new Map<string, string>();
  const xfa = value(acroForm, 'XFA');
  if (!xfa) return out;
  const text = (num: number): string => { const o = objects.get(num); const d = o ? decoded(o) : undefined; return d ? d.toString('utf8') : ''; };
  if (xfa.startsWith('[')) {
    const items = [...xfa.matchAll(/\(([^)]*)\)\s+(\d+)\s+\d+\s+R/g)];
    for (const m of items) out.set(m[1], text(Number(m[2])));
  } else for (const n of refs(xfa)) out.set('xdp', text(n));
  return out;
}

/** The leaf values of the data part: name to the values in the order they appear (a name can repeat). */
function dataOf(xml: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const data = /<xfa:data\b[^>]*>([\s\S]*?)<\/xfa:data>/.exec(xml)?.[1] ?? '';
  for (const m of data.matchAll(/<([A-Za-z_][\w.-]*)(?:\s[^>]*)?>([^<]*)<\/\1>/g)) out.set(m[1], [...(out.get(m[1]) ?? []), unxml(m[2].trim())]);
  return out;
}

/** The fields of an XFA form, with the values of its data part. Scripts in the form are never run. */
export function readXfa(parts: ReadonlyMap<string, string>, first: number): FormField[] {
  const template = parts.get('template') ?? [...parts.values()].find((x) => /<template\b/.test(x)) ?? '';
  const data = dataOf(parts.get('datasets') ?? [...parts.values()].find((x) => /<xfa:datasets\b/.test(x)) ?? '');
  const seen = new Map<string, number>();
  const fields: FormField[] = [];
  for (const m of template.matchAll(/<field\b([^>]*)>([\s\S]*?)<\/field>/g)) {
    const name = /\bname="([^"]*)"/.exec(m[1])?.[1];
    if (!name) continue;
    const at = seen.get(name) ?? 0;
    seen.set(name, at + 1);
    const type = UI.find(([re]) => re.test(m[2]))?.[1] ?? 'unknown';
    const raw = data.get(name)?.[at] ?? null;
    const required = /<validate\b[^>]*\bnullTest="error"/.test(m[2]) || /\brequired="1"/.test(m[1]);
    const password = /<passwordEdit\b/.test(m[2]);
    const value = type === 'signature' || password ? null : raw === '' ? null : raw;
    fields.push({
      id: `f${first + fields.length}`, name, kind: 'xfa', type, value, values: value === null ? [] : [value], checked: type === 'checkbox' ? raw !== null && raw !== '' && raw !== '0' && raw.toLowerCase() !== 'off' : null, defaultValue: null,
      empty: raw === null || raw === '', required, readOnly: /\baccess="(readOnly|protected|nonInteractive)"/.test(m[1]), multiline: /<textEdit\b[^>]*\bmultiLine="1"/.test(m[2]), protectedValue: password, signed: type === 'signature' ? raw !== null && raw !== '' : null,
      maxLength: Number(/<text\b[^>]*\bmaxChars="(\d+)"/.exec(m[2])?.[1] ?? 0) || null, options: [...m[2].matchAll(/<item>([^<]*)<\/item>/g)].map((o) => ({ value: unxml(o[1]), label: unxml(o[1]) })), page: null, bbox: null,
    });
  }
  return fields;
}
