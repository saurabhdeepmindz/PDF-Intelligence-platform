/**
 * @file    chart-finder.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Chart finder. In plain words: finds the charts and diagrams of the pages from their captions (Figure 3, Chart 2 ...): a captioned picture is a chart region as it is, and a drawn chart is the small print (axis names, labels, values) just over or under its caption; gives the words found in each region.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/charts/chart-finder.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-005
 * @ac       AC-RCH-18, AC-RCH-21
 * @contract API-CNT-04
 * @subtask  ST-RCH01-005-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';
import type { LaidBlock, LaidPage } from '../extraction/layout-analysis.policy';
import type { ChartInput } from './chart-model';

export interface FigureRef { id: string; page: number; bbox: BoundingBox | null; caption: { text: string; blockId: string } | null }
export interface Candidate extends ChartInput { captionBlockId: string }
export const MAX_CHARTS = 20;
const CAPTION = /^\s*(figure|fig\.?|chart|graph|diagram|exhibit)\s*[\dA-Za-z.-]*\s*[:.\-–]?/i;
const REACH = 260;      // points of small print taken over or under a caption
const MIN_BLOCKS = 3;   // fewer small blocks than this is no drawn chart

const union = (bs: readonly BoundingBox[]): BoundingBox => {
  const x0 = Math.min(...bs.map((b) => b.x)), y0 = Math.min(...bs.map((b) => b.y));
  return { x: x0, y: y0, width: Math.max(...bs.map((b) => b.x + b.width)) - x0, height: Math.max(...bs.map((b) => b.y + b.height)) - y0 };
};
const small = (b: LaidBlock, body: number): boolean => b.type !== 'heading' && b.type !== 'title' && (b.size < body * 0.95 || b.text.length <= 14);
const inside = (b: BoundingBox, r: BoundingBox): boolean => b.x < r.x + r.width && b.x + b.width > r.x && b.y < r.y + r.height && b.y + b.height > r.y;
const GAP = 20;   // points between two columns of a chart
/** The words of a chart column by column (left to right), each column from top to bottom, so that a label stays next to its value. */
function reading(bs: readonly LaidBlock[]): string[] {
  const sorted = bs.slice().sort((a, b) => a.bbox.x + a.bbox.width / 2 - (b.bbox.x + b.bbox.width / 2));
  const columns: LaidBlock[][] = [];
  for (const b of sorted) {
    const last = columns[columns.length - 1];
    const mid = (x: LaidBlock): number => x.bbox.x + x.bbox.width / 2;
    if (last && mid(b) - mid(last[last.length - 1]) <= GAP) last.push(b); else columns.push([b]);
  }
  return columns.flatMap((c) => c.sort((a, b) => a.bbox.y - b.bbox.y)).flatMap((b) => b.text.split(/\r?\n/).map((t) => t.trim()).filter(Boolean));
}

/** The chart regions of the pages, in reading order, at most MAX_CHARTS. `figures` are the pictures already found, with their captions. */
export function findCharts(pages: readonly LaidPage[], figures: readonly FigureRef[]): { charts: Candidate[]; truncated: boolean } {
  const out: Candidate[] = [];
  let truncated = false;
  for (const p of pages) {
    for (const c of p.blocks.filter((b) => b.type === 'caption' && CAPTION.test(b.text)).sort((a, b) => a.bbox.y - b.bbox.y)) {
      if (out.length >= MAX_CHARTS) { truncated = true; return { charts: out, truncated }; }
      const pic = figures.find((f) => f.caption?.blockId === c.id && f.bbox);
      let region: BoundingBox | null = null;
      let blocks: LaidBlock[] = [];
      if (pic?.bbox) { region = pic.bbox; blocks = p.blocks.filter((b) => b !== c && b.type !== 'caption' && inside(b.bbox, pic.bbox as BoundingBox)); }
      else {
        const others = p.blocks.filter((b) => b !== c && b.type !== 'caption' && small(b, p.bodySize));
        const over = others.filter((b) => b.bbox.y + b.bbox.height <= c.bbox.y + 2 && c.bbox.y - (b.bbox.y + b.bbox.height) <= REACH && c.bbox.y - b.bbox.y <= REACH);
        const under = others.filter((b) => b.bbox.y >= c.bbox.y + c.bbox.height - 2 && b.bbox.y - (c.bbox.y + c.bbox.height) <= REACH);
        blocks = over.length >= under.length ? over : under;
        if (blocks.length >= MIN_BLOCKS) region = union(blocks.map((b) => b.bbox));
        else blocks = [];
      }
      out.push({ id: `c${out.length + 1}`, page: p.page, bbox: region ?? { ...c.bbox }, caption: c.text.replace(/\s+/g, ' ').trim(), texts: reading(blocks), imageId: pic?.id ?? null, captionBlockId: c.id });
    }
  }
  return { charts: out, truncated };
}
