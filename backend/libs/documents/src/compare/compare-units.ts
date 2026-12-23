/**
 * @file    compare-units.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The comparison of two lists of blocks. In plain words: lines up the blocks that did not change, then pairs the blocks that were deleted with the blocks that were added when they are alike, and lists what was added, deleted or changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/compare-units.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-CMP-02, AC-CMP-03
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-02
 */


import { likeness, lcsPairs, wordSegments } from './diff';
import type { Segment } from './diff';
import { keyOf } from './text-units';
import type { CompareOptions, Unit } from './text-units';

export const MATCH_FROM = 0.5;
export interface Place { ref: string; page: number; section: string | null; bbox: Unit['bbox']; text: string }
export interface Change { kind: 'added' | 'deleted' | 'changed'; from: Place | null; to: Place | null; similarity: number | null; segments: Segment[] }
export interface Compared { changes: Change[]; unchanged: number }
const place = (u: Unit): Place => ({ ref: u.ref, page: u.page, section: u.section, bbox: u.bbox, text: u.text });

/** What was added, deleted or changed between two lists of blocks, in the order of the new version (deleted blocks stand where they were). */
export function compareUnits(from: readonly Unit[], to: readonly Unit[], o: CompareOptions): Compared {
  const pairs = lcsPairs(from.map((u) => keyOf(u.text, o)), to.map((u) => keyOf(u.text, o)));
  const changes: Change[] = [];
  let i = 0;
  let j = 0;
  const gap = (ei: number, ej: number): void => {
    const gone = from.slice(i, ei);
    const came = to.slice(j, ej);
    let c = 0;
    for (const d of gone) {
      let hit = -1;
      let best = MATCH_FROM;
      for (let k = c; k < came.length; k += 1) { const s = likeness(d.text, came[k].text); if (s >= best) { best = s; hit = k; if (s === 1) break; } }
      if (hit < 0) { changes.push({ kind: 'deleted', from: place(d), to: null, similarity: null, segments: [{ op: 'delete', text: d.text }] }); continue; }
      for (; c < hit; c += 1) changes.push({ kind: 'added', from: null, to: place(came[c]), similarity: null, segments: [{ op: 'insert', text: came[c].text }] });
      changes.push({ kind: 'changed', from: place(d), to: place(came[hit]), similarity: best, segments: wordSegments(d.text, came[hit].text, o.ignoreCase) });
      c = hit + 1;
    }
    for (; c < came.length; c += 1) changes.push({ kind: 'added', from: null, to: place(came[c]), similarity: null, segments: [{ op: 'insert', text: came[c].text }] });
  };
  for (const [pi, pj] of pairs) { gap(pi, pj); i = pi + 1; j = pj + 1; }
  gap(from.length, to.length);
  return { changes, unchanged: pairs.length };
}
