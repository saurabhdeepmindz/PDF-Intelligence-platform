/**
 * @file    footnote-links.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Joins footnote anchors to their notes. In plain words: a small raised number or mark that follows a word is an anchor; a small block near the foot of the page that starts with the same number or mark is its note; each anchor is listed with the text of its note and the place of the anchor.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/footnote-links.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-006
 * @ac       AC-EXT-22, AC-EXT-23, AC-EXT-24, AC-EXT-25
 * @contract API-CNT-02
 * @subtask  ST-EXT01-006-BE-02
 */


import type { LinkItem, TextBlock } from './content-model';
import type { Run } from './content-stream';

const MARK = /^(\d{1,3}|[*†‡§])$/;
const NOTE = /^(\d{1,3}|[*†‡§])[\s.)]+(\S.*)$/;
const round = (n: number): number => Math.round(n * 100) / 100;

function bodySizeOf(runs: Run[]): number {
  const by = new Map<number, number>();
  for (const r of runs) by.set(Math.round(r.size * 2) / 2, (by.get(Math.round(r.size * 2) / 2) ?? 0) + r.text.length);
  return [...by.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
}

/** The anchors of a page joined to their notes. A note is a small block in the lower part of the page that starts with the mark of an anchor. */
export function footnoteLinks(page: number, runs: Run[], blocks: TextBlock[], height: number, left: number, bottom: number): LinkItem[] {
  const body = bodySizeOf(runs);
  if (!body) return [];
  const notes = new Map<string, string>();
  for (const b of blocks) {
    const m = b.bbox.y > 0.6 * height && b.size <= 0.9 * body ? NOTE.exec(b.text) : null;
    if (m && !notes.has(m[1])) notes.set(m[1], m[2]);
  }
  const out: LinkItem[] = [];
  for (const r of runs) {
    const mark = r.text.trim();
    if (!MARK.test(mark) || r.size > 0.8 * body || r.angle !== 0) continue;
    const near = runs.find((n) => n !== r && n.size >= 1.25 * r.size && Math.abs(n.x + n.width - r.x) < 3 && r.y - n.y > 0 && r.y - n.y < n.size);
    if (!near) continue;
    const note = notes.get(mark);
    out.push({ kind: 'footnote', page, text: mark, target: note ?? null, targetPage: note ? page : undefined, bbox: { x: round(r.x - left), y: round(height - (r.y - bottom) - 0.8 * r.size), width: round(r.width), height: round(r.size) } });
  }
  return out;
}
