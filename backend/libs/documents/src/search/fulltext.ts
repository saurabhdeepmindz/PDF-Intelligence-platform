/**
 * @file    fulltext.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The word search. In plain words: cuts text into words, scores passages by how well they match the words asked for, and cuts a short extract with the matching words marked.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/search/fulltext.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-001
 * @ac       AC-SRC-01, AC-SRC-03
 * @contract API-SRC-01
 * @subtask  ST-SRC01-001-BE-02
 */


export interface Passage { documentId: string; blockId: string; page: number; sectionId: string | null; text: string; kind: 'heading' | 'text' }
export interface Hit { passage: Passage; score: number; matched: string[] }
export interface Marked { extract: string; highlights: Array<{ start: number; end: number }> }

const STOP = new Set('the a an and or of to in on at by for with from as is are was were be been it its this that these those not no than then there which who whom whose what when where why how'.split(' '));
const stem = (w: string): string => (w.length > 4 && w.endsWith('ies') ? `${w.slice(0, -3)}y` : w.length > 4 && /(ss|x|z|ch|sh)es$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
/** The words of a text with their place in it, in lower case and lightly stemmed; very common words are left out. */
export function words(text: string): Array<{ term: string; start: number; end: number }> {
  const out: Array<{ term: string; start: number; end: number }> = [];
  for (const m of text.matchAll(/[\p{L}\p{N}]+/gu)) {
    const w = m[0].toLowerCase();
    if (STOP.has(w) || (w.length < 2 && !/\d/.test(w))) continue;
    out.push({ term: stem(w), start: m.index ?? 0, end: (m.index ?? 0) + m[0].length });
  }
  return out;
}
export const queryTerms = (q: string): string[] => [...new Set(words(q).map((w) => w.term))];

const K1 = 1.2;
const B = 0.75;
/** Scores the passages by BM25: a passage that holds more of the words asked for, and the rarer ones, ranks higher; a passage with none of them is left out. Heading passages count a little more. */
export function rank(passages: readonly Passage[], terms: readonly string[]): Hit[] {
  if (terms.length === 0 || passages.length === 0) return [];
  const docs = passages.map((p) => { const ws = words(p.text).map((w) => w.term); const tf = new Map<string, number>(); for (const t of ws) tf.set(t, (tf.get(t) ?? 0) + 1); return { p, tf, len: ws.length }; });
  const avg = docs.reduce((a, d) => a + d.len, 0) / docs.length || 1;
  const hits: Hit[] = [];
  const n = docs.length;
  const df = new Map(terms.map((t) => [t, docs.filter((d) => d.tf.has(t)).length] as const));
  for (const d of docs) {
    let score = 0;
    const matched: string[] = [];
    for (const t of terms) {
      const f = d.tf.get(t) ?? 0;
      if (f === 0) continue;
      matched.push(t);
      const idf = Math.log(1 + (n - df.get(t)! + 0.5) / (df.get(t)! + 0.5));
      score += idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + B * (d.len / avg))));
    }
    if (matched.length > 0) hits.push({ passage: d.p, score: Math.round(score * (d.p.kind === 'heading' ? 1.25 : 1) * 10000) / 10000, matched });
  }
  return hits.sort((a, b) => b.score - a.score || (a.passage.page - b.passage.page) || a.passage.blockId.localeCompare(b.passage.blockId));
}

const WINDOW = 240;
/** A short extract of the passage around the first matching word, with the places (start and end, inside the extract) of every matching word. */
export function mark(text: string, terms: readonly string[], wholeStart = false): Marked {
  const set = new Set(terms);
  const found = words(text).filter((w) => set.has(w.term));
  const first = wholeStart ? 0 : found[0]?.start ?? 0;
  const from = text.length <= WINDOW ? 0 : Math.max(0, Math.min(first - Math.floor(WINDOW / 4), text.length - WINDOW));
  const to = Math.min(text.length, from + WINDOW);
  return { extract: text.slice(from, to), highlights: found.filter((w) => w.start >= from && w.end <= to).map((w) => ({ start: w.start - from, end: w.end - from })) };
}
