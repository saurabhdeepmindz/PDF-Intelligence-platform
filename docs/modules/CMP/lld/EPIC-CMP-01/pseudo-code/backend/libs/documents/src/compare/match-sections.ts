/**
 * @file    match-sections.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The matching of the sections of two versions. In plain words: pairs each section of the old version with the section of the new version that has the same content (even when it moved or was renumbered), says which sections were added or removed, and gives a score so that a doubtful pair can be looked at by a person.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/match-sections.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-002
 * @ac       AC-CMP-06, AC-CMP-07, AC-CMP-08, AC-CMP-09
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-002-BE-02
 */


import { bagLikeness, bagOf, likeness } from './diff';
import { compareUnits } from './compare-units';
import type { Change } from './compare-units';
import type { Section } from './structure';
import { keyOf } from './text-units';
import type { CompareOptions } from './text-units';

export const MATCH_SECTION_FROM = 0.5;
export const DOUBTFUL_BELOW = 0.8;
export type SectionStatus = 'unchanged' | 'changed' | 'added' | 'removed';
export interface SectionRef { id: string; number: string | null; title: string | null; level: number; page: number }
export interface SectionPair { status: SectionStatus; from: SectionRef | null; to: SectionRef | null; score: number | null; needsReview: boolean; moved: boolean; renumbered: boolean; retitled: boolean; changes: Change[] }
const ref = (s: Section): SectionRef => ({ id: s.id, number: s.number, title: s.title, level: s.level, page: s.page });
const round = (n: number): number => Math.round(n * 1000) / 1000;

/** The longest run of new positions that keeps the order of the old ones: the pairs outside it are the ones that moved. */
function inOrder(positions: readonly number[]): Set<number> {
  const best: number[] = [];
  const back: number[] = [];
  const tail: number[] = [];
  positions.forEach((p, i) => {
    let lo = 0;
    let hi = tail.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (positions[tail[mid]] < p) lo = mid + 1; else hi = mid; }
    tail[lo] = i;
    back[i] = lo > 0 ? tail[lo - 1] : -1;
    best[lo] = i;
  });
  const keep = new Set<number>();
  for (let i = tail.at(-1) ?? -1; i >= 0; i = back[i]) keep.add(i);
  return keep;
}

/** Pairs the sections by what they say (the words of the body first, the title second), the best pair first, each section once. A pair needs at least half of the words in common. */
export function matchSections(from: readonly Section[], to: readonly Section[], o: CompareOptions): SectionPair[] {
  const bf = from.map((s) => ({ body: bagOf(s.body), title: s.title ?? '' }));
  const bt = to.map((s) => ({ body: bagOf(s.body), title: s.title ?? '' }));
  const same = (a: Section, b: Section): boolean => keyOf(a.body, o) === keyOf(b.body, o) && keyOf(a.title ?? '', o) === keyOf(b.title ?? '', o);
  const cands: Array<{ i: number; j: number; score: number }> = [];
  from.forEach((a, i) => to.forEach((b, j) => {
    const score = same(a, b) ? 1 : bf[i].body.words === 0 && bt[j].body.words === 0 ? likeness(bf[i].title, bt[j].title) : 0.75 * bagLikeness(bf[i].body, bt[j].body) + 0.25 * likeness(bf[i].title, bt[j].title);
    if (score >= MATCH_SECTION_FROM) cands.push({ i, j, score });
  }));
  cands.sort((x, y) => y.score - x.score || Math.abs(x.i - x.j) - Math.abs(y.i - y.j) || x.i - y.i);
  const toOf = new Map<number, { j: number; score: number }>();
  const taken = new Set<number>();
  for (const c of cands) if (!toOf.has(c.i) && !taken.has(c.j)) { toOf.set(c.i, { j: c.j, score: c.score }); taken.add(c.j); }
  const matched = [...toOf.keys()].sort((a, b) => a - b);
  const keep = inOrder(matched.map((i) => toOf.get(i)!.j));
  const moved = new Set(matched.filter((_, k) => !keep.has(k)));
  const out: Array<{ at: number; pair: SectionPair }> = [];
  from.forEach((a, i) => {
    const m = toOf.get(i);
    if (!m) { out.push({ at: (matched.filter((k) => k < i).map((k) => toOf.get(k)!.j).at(-1) ?? -1) + 0.5, pair: { status: 'removed', from: ref(a), to: null, score: null, needsReview: false, moved: false, renumbered: false, retitled: false, changes: [] } }); return; }
    const b = to[m.j];
    const changes = same(a, b) ? [] : compareUnits(a.level > 0 ? a.units.slice(1) : a.units, b.level > 0 ? b.units.slice(1) : b.units, o).changes;
    out.push({ at: m.j, pair: { status: changes.length > 0 ? 'changed' : 'unchanged', from: ref(a), to: ref(b), score: round(m.score), needsReview: m.score < DOUBTFUL_BELOW, moved: moved.has(i), renumbered: (a.number ?? '') !== (b.number ?? ''), retitled: keyOf(a.title ?? '', o) !== keyOf(b.title ?? '', o), changes } });
  });
  to.forEach((b, j) => { if (!taken.has(j)) out.push({ at: j, pair: { status: 'added', from: null, to: ref(b), score: null, needsReview: false, moved: false, renumbered: false, retitled: false, changes: [] } }); });
  return out.sort((x, y) => x.at - y.at).map((x) => x.pair);
}
