/**
 * @file    hybrid.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * The combined ranking of the search. In plain words: puts the score of the words and the score of the meaning of each passage into one score, with the weight each one carries, and keeps both parts so that the order can be explained.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/libs/documents/src/search/hybrid.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-SRC01-003
 * @ac       AC-SRC-11, AC-SRC-12, AC-SRC-14
 * @contract API-SRC-01
 * @subtask  ST-SRC01-003-BE-01
 */


import type { Hit, Passage } from './fulltext';

export interface Weights { words: number; meaning: number }
export const DEFAULT_WEIGHTS: Weights = { words: 0.5, meaning: 0.5 };
export interface Scored { passage: Passage; score: number; words: number | null; meaning: number | null; matched: string[] }
const round = (n: number): number => Math.round(n * 10000) / 10000;

/** One list from the two: the score of the words is brought to 0 to 1 (the best passage of the search is 1), the closeness of the meaning already is, and the two are added by their weights and divided by the sum of the weights. A passage found by only one of them takes 0 for the other. Both parts are kept on the result. */
export function fuse(byWords: readonly Hit[], byMeaning: readonly Hit[], w: Weights): Scored[] {
  const top = Math.max(0, ...byWords.map((h) => h.score)) || 1;
  const all = new Map<string, Scored>();
  const key = (p: Passage): string => `${p.documentId}:${p.blockId}`;
  for (const h of byWords) all.set(key(h.passage), { passage: h.passage, score: 0, words: round(h.score / top), meaning: null, matched: h.matched });
  for (const h of byMeaning) { const s = all.get(key(h.passage)); if (s) s.meaning = h.score; else all.set(key(h.passage), { passage: h.passage, score: 0, words: null, meaning: h.score, matched: [] }); }
  const total = w.words + w.meaning;
  for (const s of all.values()) s.score = round(((w.words * (s.words ?? 0)) + (w.meaning * (s.meaning ?? 0))) / total);
  return [...all.values()].sort((a, b) => b.score - a.score || a.passage.page - b.passage.page || a.passage.blockId.localeCompare(b.passage.blockId));
}
