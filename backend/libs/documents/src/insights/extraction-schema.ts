/**
 * @file    extraction-schema.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The target schema of a data extraction. In plain words: reads the schema the caller sends (the values wanted, their types and limits), refuses what is outside the contract, and checks a value found against the schema before it is returned.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/insights/extraction-schema.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-004
 * @ac       AC-INS-14, AC-INS-18, AC-SEC-INS-02
 * @contract API-CNT-11
 * @subtask  ST-INS01-004-BE-03
 */


import { iso, monthOf, year } from './entity-model';
import type { Problem } from './type-definitions';

export const VALUE_TYPES = ['string', 'number', 'integer', 'boolean', 'date'] as const;
export type ValueType = (typeof VALUE_TYPES)[number];
export const MAX_FIELDS = 50, MAX_ENUM = 20, DEFAULT_FLAG_BELOW = 0.6;
/** One value wanted: its name, its type, what it means in words and the limits a value must keep. */
export interface FieldSpec { name: string; type: ValueType; description: string; enum: string[] | null; minLength: number | null; maxLength: number | null; minimum: number | null; maximum: number | null }
export interface ExtractionRequest { fields: FieldSpec[]; required: string[]; flagBelow: number }
export type Value = string | number | boolean;

const NAME = /^[A-Za-z][A-Za-z0-9_]{0,47}$/;
const TOP = ['schema', 'flag_below'], SCHEMA = ['properties', 'required'];
const PROP = ['type', 'description', 'enum', 'minLength', 'maxLength', 'minimum', 'maximum'];
const bad = (field: string, problem: string): Problem[] => [{ field, problem }];
const plain = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const whole = (v: unknown, hi: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= hi;

function property(name: string, v: unknown): FieldSpec | Problem[] {
  const at = `schema.properties.${name}`;
  if (!plain(v)) return bad(at, 'give an object with at least a type');
  const extra = Object.keys(v).find((k) => !PROP.includes(k));
  if (extra) return bad(`${at}.${extra}`, 'this field is not part of the contract');
  if (typeof v.type !== 'string' || !(VALUE_TYPES as readonly string[]).includes(v.type)) return bad(`${at}.type`, `give one of: ${VALUE_TYPES.join(', ')}`);
  const type = v.type as ValueType;
  if (v.description !== undefined && (typeof v.description !== 'string' || v.description.length > 200)) return bad(`${at}.description`, 'give text of up to 200 characters');
  let list: string[] | null = null;
  if (v.enum !== undefined) {
    if (type !== 'string') return bad(`${at}.enum`, 'a list of values goes with the type string');
    if (!Array.isArray(v.enum) || v.enum.length === 0 || v.enum.length > MAX_ENUM || v.enum.some((e) => typeof e !== 'string' || e.length === 0 || e.length > 100)) return bad(`${at}.enum`, `give 1 to ${MAX_ENUM} texts of up to 100 characters`);
    list = [...new Set(v.enum as string[])];
  }
  for (const k of ['minLength', 'maxLength'] as const) if (v[k] !== undefined && (type !== 'string' || !whole(v[k], 10_000))) return bad(`${at}.${k}`, type === 'string' ? 'give a whole number from 0 to 10000' : 'goes with the type string');
  for (const k of ['minimum', 'maximum'] as const) if (v[k] !== undefined && ((type !== 'number' && type !== 'integer') || typeof v[k] !== 'number' || !Number.isFinite(v[k]))) return bad(`${at}.${k}`, type === 'number' || type === 'integer' ? 'give a number' : 'goes with the type number or integer');
  const n = (k: string): number | null => (typeof v[k] === 'number' ? (v[k] as number) : null);
  return { name, type, description: typeof v.description === 'string' ? v.description : '', enum: list, minLength: n('minLength'), maxLength: n('maxLength'), minimum: n('minimum'), maximum: n('maximum') };
}

/** The body of a request: the schema (the values wanted) and the confidence below which a value is flagged. */
export function extractionRequest(input: unknown): ExtractionRequest | Problem[] {
  if (!plain(input)) return bad('body', 'send an object with a schema');
  const extra = Object.keys(input).find((k) => !TOP.includes(k));
  if (extra) return bad(extra, 'this field is not part of the contract');
  const s = input.schema;
  if (!plain(s)) return bad('schema', 'give an object with properties');
  const other = Object.keys(s).find((k) => !SCHEMA.includes(k));
  if (other) return bad(`schema.${other}`, 'this field is not part of the contract');
  if (!plain(s.properties)) return bad('schema.properties', 'give an object: one entry for each value wanted');
  const names = Object.keys(s.properties);
  if (names.length === 0 || names.length > MAX_FIELDS) return bad('schema.properties', `name 1 to ${MAX_FIELDS} values`);
  const fields: FieldSpec[] = [];
  for (const name of names) {
    if (!NAME.test(name)) return bad(`schema.properties.${name.slice(0, 48)}`, 'a name starts with a letter and has letters, digits and underscores only (up to 48)');
    const f = property(name, s.properties[name]);
    if (Array.isArray(f)) return f;
    fields.push(f);
  }
  let required: string[] = [];
  if (s.required !== undefined) {
    if (!Array.isArray(s.required) || s.required.some((r) => typeof r !== 'string' || !names.includes(r))) return bad('schema.required', 'give a list of names that are in properties');
    required = [...new Set(s.required as string[])];
  }
  const fb = input.flag_below;
  if (fb !== undefined && !whole(fb, 100)) return bad('flag_below', 'give a whole number from 0 to 100 (percent)');
  return { fields, required, flagBelow: fb === undefined ? DEFAULT_FLAG_BELOW : (fb as number) / 100 };
}

const DATES: Array<[RegExp, (m: RegExpExecArray) => string | null]> = [
  [/^(\d{4})-(\d{2})-(\d{2})$/, (m) => iso(+m[1], +m[2], +m[3])],
  [/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})$/, (m) => iso(year(m[3]), +m[2], +m[1])],
  [/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/, (m) => (monthOf(m[2]) > 0 ? iso(+m[3], monthOf(m[2]), +m[1]) : null)],
  [/^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/, (m) => (monthOf(m[1]) > 0 ? iso(+m[3], monthOf(m[1]), +m[2]) : null)],
];

/** The typed value of the text found, or the reason it does not fit the schema: type first, then the limits of the field. */
export function checkValue(f: FieldSpec, raw: string): { value: Value } | { reason: string } {
  const text = raw.trim();
  let value: Value;
  if (f.type === 'string') {
    const hit = f.enum ? f.enum.find((e) => e.toLowerCase() === text.toLowerCase()) : text;
    if (hit === undefined) return { reason: `"${text.slice(0, 60)}" is not one of the values allowed: ${f.enum!.join(', ')}` };
    value = hit;
    if (f.minLength !== null && value.length < f.minLength) return { reason: `the text is shorter than ${f.minLength} characters` };
    if (f.maxLength !== null && value.length > f.maxLength) return { reason: `the text is longer than ${f.maxLength} characters` };
  } else if (f.type === 'number' || f.type === 'integer') {
    const digits = /-?\d[\d,]*(?:\.\d+)?/.exec(text);
    const n = digits ? Number(digits[0].replace(/,/g, '')) : NaN;
    if (!Number.isFinite(n)) return { reason: `"${text.slice(0, 60)}" is not a number` };
    if (f.type === 'integer' && !Number.isInteger(n)) return { reason: `${n} is not a whole number` };
    if (f.minimum !== null && n < f.minimum) return { reason: `${n} is below the minimum of ${f.minimum}` };
    if (f.maximum !== null && n > f.maximum) return { reason: `${n} is above the maximum of ${f.maximum}` };
    value = n;
  } else if (f.type === 'boolean') {
    const t = text.toLowerCase();
    if (/^(yes|true)$/.test(t)) value = true; else if (/^(no|false)$/.test(t)) value = false; else return { reason: `"${text.slice(0, 60)}" is not yes or no` };
  } else {
    let d: string | null = null;
    for (const [re, make] of DATES) { const m = re.exec(text); if (m) { d = make(m); break; } }
    if (d === null) return { reason: `"${text.slice(0, 60)}" is not a date that exists` };
    value = d;
  }
  return { value };
}
