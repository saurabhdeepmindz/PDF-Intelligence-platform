/**
 * @file    form-reader.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Form fields of a PDF. In plain words: reads the fillable fields of an AcroForm (names joined through the groups they sit in, types, values, choices, flags, page and place) and of an XFA form, lists a field with no value as empty, and never gives the value of a password field or the bytes of a signature.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/forms/form-reader.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-003
 * @ac       AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13
 * @contract API-CNT-05
 * @subtask  ST-RCH01-003-BE-02
 */


import { boxOf } from '../images/image-reader';
import { pageList, resolveRef } from '../extraction/page-tree';
import { catalogOf, decodeText, readObjects, refs, stringValue, value } from '../extraction/pdf-objects';
import type { PdfObject } from '../extraction/pdf-objects';
import { MAX_FIELDS } from './form-model';
import type { FieldOption, FieldType, FormField, FormRead } from './form-model';
import { readXfa, xfaParts } from './xfa-reader';

const FF = { readOnly: 1, required: 2, multiline: 4096, password: 8192, radio: 32768, push: 65536, combo: 131072, multi: 2097152 };
const MAX_DEPTH = 24;

/** The dictionary text with the dictionaries inside it emptied (<<>>), so that a key is read from the field itself and not from a sub-dictionary. */
export function shallow(dict: string): string {
  let out = '', depth = 0;
  for (let i = 0; i < dict.length; i++) {
    if (dict.startsWith('<<', i)) { depth += 1; out += depth <= 2 ? (depth === 1 ? '<<' : '<<>>') : ''; i += 1; continue; }
    if (dict.startsWith('>>', i)) { depth -= 1; out += depth === 0 ? '>>' : ''; i += 1; continue; }
    if (depth <= 1) out += dict[i];
  }
  return out;
}

const text = (d: string, key: string): string | null => { const s = stringValue(d, key); return s === undefined ? null : decodeText(s); };
/** Strings of an array written ( ... ) or < ... > in order; a pair [export display] gives both. */
function items(arr: string): Array<string[]> {
  const out: Array<string[]> = [];
  const one = (s: string): string[] => [...s.matchAll(/\(((?:\\.|[^\\()])*)\)|<([0-9a-fA-F\s]*)>/g)].map((m) => decodeText(m[2] !== undefined ? stringValue(`/K <${m[2]}>`, 'K') ?? '' : stringValue(`/K (${m[1]})`, 'K') ?? ''));
  const inner = arr.trim().replace(/^\[/, '').replace(/\]$/, '');
  for (const m of inner.matchAll(/\[([^[\]]*)\]|\(((?:\\.|[^\\()])*)\)|<([0-9a-fA-F\s]*)>/g)) out.push(m[1] !== undefined ? one(m[1]) : one(m[0]));
  return out;
}
const nameOf = (v: string | undefined): string | null => (v && v.startsWith('/') ? decodeURIComponent(v.slice(1).replace(/#([0-9a-fA-F]{2})/g, '%$1')) : null);

interface Inh { ft?: string; ff: number; v?: string; dv?: string; opt?: string; maxLen?: number }

function typeOf(ft: string | undefined, ff: number): FieldType {
  if (ft === '/Tx') return 'text';
  if (ft === '/Btn') return ff & FF.push ? 'button' : ff & FF.radio ? 'radio' : 'checkbox';
  if (ft === '/Ch') return ff & FF.combo ? 'choice' : 'list';
  return ft === '/Sig' ? 'signature' : 'unknown';
}

/** The fillable fields of the file, and what kind of form it is. A form that cannot be read gives the reason in `problems`. */
export function readForm(bytes: Buffer): FormRead {
  const objects = readObjects(bytes);
  const cat = catalogOf(objects, bytes.toString('latin1'));
  const af = cat ? resolveRef(objects, value(cat.dict, 'AcroForm')) : '';
  if (!af) return { type: 'none', fields: [], problems: [] };
  const problems: string[] = [];
  const pages = pageList(objects, bytes.toString('latin1'));
  const owner = new Map<number, number>();
  pages.forEach((p, i) => { for (const n of refs(resolveRef(objects, value(p.obj.dict, 'Annots')))) owner.set(n, i); });
  const fields: FormField[] = [];
  const visit = (num: number, parent: string, inh: Inh, depth: number): void => {
    const o = objects.get(num);
    if (!o || depth > MAX_DEPTH) return;
    if (fields.length >= MAX_FIELDS) { if (!problems.length) problems.push(`only the first ${MAX_FIELDS} fields are read`); return; }
    const d = shallow(o.dict);
    const t = text(d, 'T');
    const name = t === null ? parent : parent ? `${parent}.${t}` : t;
    const here: Inh = { ft: value(d, 'FT') ?? inh.ft, ff: Number(value(d, 'Ff') ?? inh.ff) || 0, v: value(d, 'V') ?? (stringValue(d, 'V') !== undefined ? `\u0000${num}` : undefined) ?? inh.v, dv: value(d, 'DV') ?? inh.dv, opt: value(d, 'Opt') ?? inh.opt, maxLen: Number(value(d, 'MaxLen') ?? inh.maxLen) || undefined };
    const kids = refs(value(d, 'Kids'));
    const named = kids.filter((k) => text(shallow(objects.get(k)?.dict ?? ''), 'T') !== null);
    if (named.length) { for (const k of named) visit(k, name, { ...here, v: here.v?.startsWith('\u0000') ? undefined : here.v }, depth + 1); return; }
    fields.push(terminal(objects, o, d, name, here, kids.length ? kids : [num], owner, pages, fields.length + 1));
  };
  for (const n of refs(value(af, 'Fields'))) visit(n, '', { ff: 0 }, 0);
  const xfa = xfaParts(objects, af);
  const xfaFields = xfa.size ? readXfa(xfa, fields.length + 1) : [];
  if (xfa.size && !xfaFields.length) problems.push('the form is an XFA form whose fields could not be read');
  const all = [...fields, ...xfaFields];
  return { type: fields.length && xfa.size ? 'acroform+xfa' : xfa.size ? 'xfa' : 'acroform', fields: all, problems };
}

function terminal(objects: Map<number, PdfObject>, o: PdfObject, d: string, name: string, h: Inh, widgets: number[], owner: Map<number, number>, pages: ReturnType<typeof pageList>, n: number): FormField {
  const type = typeOf(h.ft, h.ff);
  const w = objects.get(widgets[0]);
  const wd = w ? shallow(w.dict) : d;
  const rect = (/\[([^\]]*)\]/.exec(value(wd, 'Rect') ?? '')?.[1] ?? '').trim().split(/\s+/).map(Number);
  const pageNo = owner.get(widgets[0]) ?? owner.get(o.num) ?? (() => { const p = refs(value(wd, 'P'))[0]; const i = pages.findIndex((x) => x.obj.num === p); return i < 0 ? undefined : i; })();
  const box = pageNo !== undefined && rect.length === 4 && rect.every(Number.isFinite) ? (() => {
    const pb = (/\[([^\]]*)\]/.exec(resolveRef(objects, pages[pageNo].inherited.box))?.[1] ?? '0 0 612 792').trim().split(/\s+/).map(Number);
    const [x0, y0, x1, y1] = [Math.min(rect[0], rect[2]), Math.min(rect[1], rect[3]), Math.max(rect[0], rect[2]), Math.max(rect[1], rect[3])];
    return boxOf([x1 - x0, 0, 0, y1 - y0, x0, y0], { x0: pb[0] ?? 0, y1: pb[3] ?? 792 });
  })() : null;
  const options: FieldOption[] = type === 'radio' || type === 'checkbox'
    ? [...new Set(widgets.flatMap((k) => [...resolveRef(objects, value(resolveRef(objects, value(objects.get(k)?.dict ?? '', 'AP')), 'N')).matchAll(/\/([^\s/<>[\]()]+)\s+\d+\s+\d+\s+R/g)].map((m) => m[1]).filter((s) => s !== 'Off')))].map((s) => ({ value: s, label: s }))
    : h.opt ? items(h.opt).map((p) => ({ value: p[0] ?? '', label: p[1] ?? p[0] ?? '' })) : [];
  const raw = h.v === undefined ? null : h.v.startsWith('\u0000') ? text(d, 'V') : h.v.startsWith('[') ? null : nameOf(h.v) ?? (h.v.startsWith('(') || h.v.startsWith('<') ? decodeText(stringValue(`/K ${h.v}`, 'K') ?? '') : h.v);
  const many = h.v?.startsWith('[') ? items(h.v).flat() : raw ? [raw] : [];
  const state = (type === 'checkbox' || type === 'radio') ? (raw ?? nameOf(value(wd, 'AS'))) : raw;
  const password = type === 'text' && !!(h.ff & FF.password);
  const signature = type === 'signature';
  const val = password || signature || type === 'button' ? null : type === 'checkbox' || type === 'radio' ? (state && state !== 'Off' ? state : null) : many.length > 1 ? many.join(', ') : many[0] ?? null;
  const empty = signature ? !h.v : password ? !h.v : (type === 'checkbox' || type === 'radio') ? !state || state === 'Off' : val === null || val === '';
  return {
    id: `f${n}`, name, kind: 'acroform', type, value: val === '' ? null : val, values: password || signature ? [] : many, checked: type === 'checkbox' || type === 'radio' ? !!state && state !== 'Off' : null,
    defaultValue: type === 'text' || type === 'choice' || type === 'list' ? (h.dv ? (nameOf(h.dv) ?? decodeText(stringValue(`/K ${h.dv}`, 'K') ?? '')) || null : null) : null, empty,
    required: !!(h.ff & FF.required), readOnly: !!(h.ff & FF.readOnly), multiline: !!(h.ff & FF.multiline), protectedValue: password, signed: signature ? !!h.v : null, maxLength: h.maxLen ?? null, options,
    page: pageNo === undefined ? null : pageNo + 1, bbox: box,
  };
}
