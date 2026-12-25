/**
 * @file    detectors.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The detection of personal and sensitive data in text. In plain words: finds Aadhaar numbers, PAN numbers, phone numbers, e-mail addresses, bank account numbers and IFSC codes, and the data types a tenant described by a mask; each find has its place and a confidence; no pattern can run for long.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/detectors.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-02
 */


export const BUILTIN_TYPES = ['aadhaar', 'pan', 'phone', 'email', 'bank_account', 'ifsc'] as const;
export type BuiltinType = (typeof BUILTIN_TYPES)[number];
export interface Found { type: string; start: number; end: number; confidence: number }
/** A data type of a tenant written as a mask: 9 stands for a digit, A for a capital letter, a for a small letter, X for a letter or a digit; every other character stands for itself. */
export interface CustomType { name: string; mask: string }
export const MAX_TEXT_CHARS = 100000;
const BANK_WORDS = /(?:account|a\/c|acct|a\.c)[^0-9]{0,15}$/i;

const D = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6], [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1], [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4], [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]];
const P = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2], [8, 9, 1, 6, 0, 4, 3, 5, 2, 7], [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1], [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]];

/** True when the digits end in a correct Verhoeff check digit (the check of an Aadhaar number). */
export function verhoeff(digits: string): boolean {
  let c = 0;
  [...digits].reverse().forEach((ch, i) => { c = D[c][P[i % 8][Number(ch)]]; });
  return c === 0;
}

const find = (text: string, re: RegExp, type: string, score: (m: RegExpExecArray) => number | undefined): Found[] => {
  const out: Found[] = [];
  for (const m of text.matchAll(re)) {
    const confidence = score(m as RegExpExecArray);
    if (confidence !== undefined) out.push({ type, start: m.index as number, end: (m.index as number) + m[0].length, confidence });
  }
  return out;
};

function builtin(text: string, want: ReadonlySet<string>): Found[] {
  const out: Found[] = [];
  if (want.has('email')) out.push(...find(text, /\b[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63}){1,4}\b/g, 'email', () => 0.95));
  if (want.has('aadhaar')) out.push(...find(text, /(?<!\d)[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}(?!\d)/g, 'aadhaar', (m) => (verhoeff(m[0].replace(/\D/g, '')) ? 0.95 : 0.5)));
  if (want.has('pan')) out.push(...find(text, /\b[A-Z]{5}\d{4}[A-Z]\b/g, 'pan', (m) => ('ABCFGHLJPT'.includes(m[0][3]) ? 0.95 : 0.6)));
  if (want.has('ifsc')) out.push(...find(text, /\b[A-Z]{4}0[A-Z0-9]{6}\b/g, 'ifsc', () => 0.9));
  if (want.has('phone')) out.push(...find(text, /(?<![\w+])(?:\+91[ -]?|91[ -]?|0)?[6-9]\d{4}[ -]?\d{5}(?!\d)/g, 'phone', (m) => (/^(?:\+91|91)/.test(m[0]) ? 0.9 : m[0].startsWith('0') ? 0.8 : 0.7)));
  if (want.has('bank_account')) out.push(...find(text, /(?<!\d)\d{9,18}(?!\d)/g, 'bank_account', (m) => (BANK_WORDS.test(text.slice(Math.max(0, (m.index as number) - 25), m.index as number)) ? 0.85 : undefined)));
  return out;
}

const alnum = (c: string | undefined): boolean => c !== undefined && /[A-Za-z0-9]/.test(c);
const fits = (token: string, c: string): boolean => (token === '9' ? c >= '0' && c <= '9' : token === 'A' ? c >= 'A' && c <= 'Z' : token === 'a' ? c >= 'a' && c <= 'z' : token === 'X' ? alnum(c) : c === token);

/** Finds a tenant's own type: the text must fit the mask character by character and stand apart from other letters or digits (no pattern language, so nothing can run long). */
function custom(text: string, t: CustomType): Found[] {
  const out: Found[] = [];
  const n = t.mask.length;
  for (let i = 0; i + n <= text.length; i += 1) {
    if (alnum(text[i - 1]) && alnum(text[i])) continue;
    let ok = true;
    for (let k = 0; ok && k < n; k += 1) ok = fits(t.mask[k], text[i + k]);
    if (ok && !(alnum(text[i + n - 1]) && alnum(text[i + n]))) { out.push({ type: t.name, start: i, end: i + n, confidence: 0.8 }); i += n - 1; }
  }
  return out;
}

/** The finds of the wanted types in the text, none over another (the surer, then the longer find wins), in the order of the text. */
export function detect(text: string, wanted: ReadonlyArray<string>, customTypes: ReadonlyArray<CustomType> = []): Found[] {
  const t = text.slice(0, MAX_TEXT_CHARS);
  const want = new Set(wanted);
  const all = [...builtin(t, want), ...customTypes.filter((c) => want.has(c.name)).flatMap((c) => custom(t, c))];
  all.sort((a, b) => b.confidence - a.confidence || (b.end - b.start) - (a.end - a.start) || a.start - b.start);
  const kept: Found[] = [];
  for (const f of all) if (!kept.some((k) => f.start < k.end && k.start < f.end)) kept.push(f);
  return kept.sort((a, b) => a.start - b.start);
}

export const levelOf = (confidence: number): 'high' | 'medium' | 'low' => (confidence >= 0.85 ? 'high' : confidence >= 0.6 ? 'medium' : 'low');
/** What is shown of a find: all but its last two characters are hidden. */
export const previewOf = (value: string): string => (value.length <= 4 ? '*'.repeat(value.length) : '*'.repeat(value.length - 2) + value.slice(-2));
