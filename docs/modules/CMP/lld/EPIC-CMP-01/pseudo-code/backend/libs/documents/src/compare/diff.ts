/**
 * @file    diff.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The difference of two texts. In plain words: finds what stayed, what was added and what was deleted, first between blocks of text and then between the words of a block that changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/diff.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-CMP-03
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-02
 */


export type Op = 'equal' | 'insert' | 'delete';
/** A piece of a changed block: the words that stayed, were added or were deleted (in the form a viewer can draw with highlighting). */
export interface Segment { op: Op; text: string }

export const MAX_WORDS = 600;
const WORD = /[\p{L}\p{N}]+/gu;
export const wordsOf = (t: string): string[] => t.toLowerCase().match(WORD) ?? [];

/** The pairs (index in a, index in b) of the longest common run of equal items. Equal ends are matched first so that a small change in a long list is fast. */
export function lcsPairs<T>(a: readonly T[], b: readonly T[], same: (x: T, y: T) => boolean = (x, y) => x === y): Array<[number, number]> {
  let head = 0;
  while (head < a.length && head < b.length && same(a[head], b[head])) head += 1;
  let ta = a.length;
  let tb = b.length;
  while (ta > head && tb > head && same(a[ta - 1], b[tb - 1])) { ta -= 1; tb -= 1; }
  const n = ta - head;
  const m = tb - head;
  const out: Array<[number, number]> = Array.from({ length: head }, (_, i): [number, number] => [i, i]);
  if (n > 0 && m > 0) {
    const w = m + 1;
    const t = new Uint16Array((n + 1) * w);   // lengths up to 65535: the callers keep their lists far below that
    for (let i = n - 1; i >= 0; i -= 1) for (let j = m - 1; j >= 0; j -= 1) t[i * w + j] = same(a[head + i], b[head + j]) ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (same(a[head + i], b[head + j])) { out.push([head + i, head + j]); i += 1; j += 1; } else if (t[(i + 1) * w + j] >= t[i * w + j + 1]) i += 1; else j += 1;
    }
  }
  for (let k = 0; k < a.length - ta; k += 1) out.push([ta + k, tb + k]);
  return out;
}

/** The words of a text counted, made once so that many texts can be compared with many. */
export type Bag = ReadonlyMap<string, number>;
export function bagOf(text: string): { words: number; bag: Bag } {
  const bag = new Map<string, number>();
  const words = wordsOf(text);
  for (const w of words) bag.set(w, (bag.get(w) ?? 0) + 1);
  return { words: words.length, bag };
}
export function bagLikeness(a: { words: number; bag: Bag }, b: { words: number; bag: Bag }): number {
  if (a.words === 0 && b.words === 0) return 1;
  let shared = 0;
  for (const [w, n] of a.bag) shared += Math.min(n, b.bag.get(w) ?? 0);
  return (2 * shared) / (a.words + b.words);
}

/** How alike two texts are, from 0 to 1 (the share of their words that they have in common). */
export function likeness(a: string, b: string): number {
  const x = wordsOf(a);
  const y = wordsOf(b);
  if (x.length === 0 && y.length === 0) return a.trim() === b.trim() ? 1 : 0;
  const count = new Map<string, number>();
  for (const w of x) count.set(w, (count.get(w) ?? 0) + 1);
  let shared = 0;
  for (const w of y) { const c = count.get(w) ?? 0; if (c > 0) { shared += 1; count.set(w, c - 1); } }
  return Math.round((2 * shared) / (x.length + y.length) * 1000) / 1000;
}

const merge = (segs: Segment[]): Segment[] => segs.reduce<Segment[]>((acc, s) => {
  const last = acc.at(-1);
  if (last && last.op === s.op) last.text += ` ${s.text}`; else acc.push({ ...s });
  return acc;
}, []);

/** The words of a changed block as pieces: words that stayed, words that were deleted and words that were added. A very long block is given as one deletion and one insertion. */
export function wordSegments(from: string, to: string, ignoreCase = false): Segment[] {
  const a = from.split(/\s+/).filter(Boolean);
  const b = to.split(/\s+/).filter(Boolean);
  if (a.length > MAX_WORDS || b.length > MAX_WORDS) return [...(a.length ? [{ op: 'delete' as const, text: a.join(' ') }] : []), ...(b.length ? [{ op: 'insert' as const, text: b.join(' ') }] : [])];
  const key = (w: string): string => (ignoreCase ? w.toLowerCase() : w);
  const pairs = lcsPairs(a, b, (x, y) => key(x) === key(y));
  const out: Segment[] = [];
  let i = 0;
  let j = 0;
  for (const [pi, pj] of pairs) {
    while (i < pi) { out.push({ op: 'delete', text: a[i] }); i += 1; }
    while (j < pj) { out.push({ op: 'insert', text: b[j] }); j += 1; }
    out.push({ op: 'equal', text: b[pj] });
    i = pi + 1;
    j = pj + 1;
  }
  while (i < a.length) { out.push({ op: 'delete', text: a[i] }); i += 1; }
  while (j < b.length) { out.push({ op: 'insert', text: b[j] }); j += 1; }
  return merge(out);
}
