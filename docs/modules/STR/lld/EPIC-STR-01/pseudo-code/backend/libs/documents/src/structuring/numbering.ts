/**
 * @file    numbering.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Numbering and sequence preservation. In plain words: the number printed in front of a heading (1.1.a, Annexure A, (iv)) is kept exactly as written and stored apart from the internal id the platform gives the section. Headings stay in their original order. A gap, a repeat or a step back in the numbering is kept as found and listed as an observation; the platform never renumbers.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/numbering.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-003
 * @ac       AC-STR-09, AC-STR-10, AC-STR-11, AC-STR-12
 * @contract API-CNT-06
 * @subtask  ST-STR01-003-BE-02
 */


import type { Heading } from './heading-hierarchy';

export type NumberKind = 'number' | 'letter' | 'roman';
export interface Numbered { headingId: string; order: number; printed: string | null; label: string | null; keyword: string | null; title: string; kind: NumberKind | null }
export type ObservationKind = 'gap' | 'repeat' | 'out_of_order';
export interface Observation { kind: ObservationKind; headingId: string; printed: string; expected: string; message: string }
export interface Numbering { entries: Numbered[]; observations: Observation[] }

const WORD = '(Annexure|Annex|Appendix|Schedule|Section|Article|Chapter|Part|Clause|Exhibit)';
const DOTTED = /^(\d+(?:\.[0-9A-Za-z]+)*\.?)(?:\s+|$)/;
const KEYED = new RegExp(`^${WORD}\\s+(\\d+|[A-Z]|[IVXLC]+|[ivxlc]+)(?:[\\s.:)–-]+|$)`, 'i');
const BRACKET = /^(\(([a-z]|[ivxlc]+)\)|([a-z])[.)])\s+/i;
const ROMAN = /^(?=[ivxlc]+$)(c{0,3})(xc|xl|l?x{0,3})(ix|iv|v?i{0,3})$/i;
const VALUES: Record<string, number> = { i: 1, v: 5, x: 10, l: 50, c: 100 };

const romanValue = (s: string): number => [...s.toLowerCase()].reduce((sum, c, i, a) => (VALUES[c] < (VALUES[a[i + 1]] ?? 0) ? sum - VALUES[c] : sum + VALUES[c]), 0);

/** The kind and the order number of one part of a label: 7, c (3), iv (4). A single letter is a letter, not a roman number. */
export function ordinal(part: string): { kind: NumberKind; n: number } {
  if (/^\d+$/.test(part)) return { kind: 'number', n: Number(part) };
  if (part.length === 1) return { kind: 'letter', n: part.toLowerCase().charCodeAt(0) - 96 };
  if (ROMAN.test(part)) return { kind: 'roman', n: romanValue(part) };
  return { kind: 'letter', n: part.toLowerCase().charCodeAt(0) - 96 };
}

interface Parsed { printed: string; label: string; keyword: string | null; title: string }
/** Reads the printed number at the start of a heading; null when there is none. The text is never changed. */
export function parseNumber(text: string): Parsed | null {
  const t = text.trim();
  const d = DOTTED.exec(t);
  if (d) return { printed: d[1], label: d[1].replace(/\.$/, ''), keyword: null, title: t.slice(d[0].length).trim() };
  const k = KEYED.exec(t);
  if (k) return { printed: t.slice(0, k[0].indexOf(k[2], k[1].length) + k[2].length), label: k[2], keyword: k[1], title: t.slice(k[0].length).trim() };
  const b = BRACKET.exec(t);
  if (b) return { printed: b[1], label: b[2] ?? b[3], keyword: null, title: t.slice(b[0].length).trim() };
  return null;
}

/** The numbering of the headings in their original order, with the gaps, repeats and steps back found in it. */
export function numberingOf(headings: readonly Heading[]): Numbering {
  const entries: Numbered[] = [];
  const observations: Observation[] = [];
  const last = new Map<string, { n: number; seen: Set<number> }>();
  headings.forEach((h, order) => {
    const p = parseNumber(h.text);
    if (!p) { entries.push({ headingId: h.id, order, printed: null, label: null, keyword: null, title: h.text, kind: null }); return; }
    const parts = p.label.split('.');
    const tail = ordinal(parts[parts.length - 1]);
    entries.push({ headingId: h.id, order, printed: p.printed, label: p.label, keyword: p.keyword, title: p.title, kind: tail.kind });
    const key = `${p.keyword ?? ''}|${tail.kind}|${parts.slice(0, -1).join('.')}`;
    const prev = last.get(key);
    const note = (kind: ObservationKind, expected: string, message: string): void => { observations.push({ kind, headingId: h.id, printed: p.printed, expected, message }); };
    if (!prev) { last.set(key, { n: tail.n, seen: new Set([tail.n]) }); return; }
    if (prev.seen.has(tail.n)) note('repeat', String(prev.n + 1), `${p.printed} appears more than once among its siblings`);
    else if (tail.n < prev.n) note('out_of_order', String(prev.n + 1), `${p.printed} comes after a later number`);
    else if (tail.n > prev.n + 1) note('gap', String(prev.n + 1), `${tail.n - prev.n - 1} number(s) are missing before ${p.printed}`);
    prev.seen.add(tail.n);
    prev.n = Math.max(prev.n, tail.n);
  });
  return { entries, observations };
}
