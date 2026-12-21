/**
 * @file    hybrid-structure.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Hybrid rule and AI approach. In plain words: the file's own outline, fonts and layout rules build the structure first. Only the few blocks the rules are not sure about (a heading that may be plain text, a paragraph that may be a heading) are put to a model, up to a limit set per document to control cost. Each heading records whether it came from the rules or from the model. The model sits behind a port, so it can be replaced, including by one installed offline; if it fails, the rules result stands.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/hybrid-structure.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-004
 * @ac       AC-STR-13, AC-STR-14, AC-STR-15, AC-STR-16
 * @contract API-CNT-06
 * @subtask  ST-STR01-004-BE-02
 */


import type { LaidBlock, LaidPage } from '../extraction/layout-analysis.policy';
import type { Heading, HeadingResult, Origin } from './heading-hierarchy';

export interface Doubt { id: string; text: string; page: number; role: 'heading' | 'content'; size: number; confidence: number }
export interface Verdict { id: string; heading: boolean; level?: number }
/** The model behind the gateway. Anything that answers these questions can stand in, including a model installed offline. */
export interface StructureModelPort { readonly id: string; judge(doubts: readonly Doubt[]): Promise<Verdict[]> }
export interface AiUse { model: string | null; asked: number; changed: number; skipped: number; limit: number; failed: string | null }
export interface Refined { found: HeadingResult; ai: AiUse }

export const DOUBTFUL_HEADING = 0.7;
export const DOUBTFUL_CONTENT = 0.6;
const ENDS = /[.;,:]$/;

/** The blocks the rules cannot settle: weak style-only headings, and short unsure paragraphs that look like headings. */
export function doubtsOf(pages: readonly LaidPage[], found: HeadingResult): Doubt[] {
  const headings = new Map(found.headings.map((h) => [h.id, h]));
  const out: Doubt[] = [];
  for (const p of pages) for (const b of p.blocks) {
    const h = headings.get(b.id);
    if (h) { if (h.source === 'style' && h.confidence < DOUBTFUL_HEADING) out.push({ id: b.id, text: b.text, page: p.page, role: 'heading', size: b.size, confidence: h.confidence }); continue; }
    if (b.type === 'paragraph' && b.confidence < DOUBTFUL_CONTENT && b.text.length <= 80 && !ENDS.test(b.text) && b.text.split(/\s+/).length <= 14) out.push({ id: b.id, text: b.text, page: p.page, role: 'content', size: b.size, confidence: b.confidence });
  }
  return out;
}

const own = (b: LaidBlock, page: number, level: number): Heading => ({ id: b.id, text: b.text, level, page, bbox: b.bbox, source: 'style', number: null, confidence: 0.7, origin: 'ai' });

/** Applies the verdicts: a heading the model rejects becomes plain text, a paragraph it accepts becomes a heading. Levels never skip a step. */
export function applyVerdicts(pages: readonly LaidPage[], found: HeadingResult, verdicts: readonly Verdict[]): HeadingResult {
  const say = new Map(verdicts.map((v) => [v.id, v]));
  const old = new Map(found.headings.map((h) => [h.id, h]));
  const headings: Heading[] = [];
  for (const p of pages) for (const b of p.blocks) {
    const v = say.get(b.id), h = old.get(b.id);
    if (h && v && !v.heading) continue;
    if (h) headings.push(v?.heading && v.level ? { ...h, level: v.level, origin: 'ai' } : h);
    else if (v?.heading) headings.push(own(b, p.page, v.level ?? 2));
  }
  let previous = 0;
  for (const h of headings) { h.level = Math.max(1, Math.min(h.level, previous + 1)); previous = h.level; }
  return headings.length ? { ...found, headings, single: false, note: null } : { ...found, headings: [], single: true, note: found.note ?? 'no recognisable headings were found; the document is returned as one section' };
}

/** Rules first; the model only for the doubtful blocks, the most doubtful first, no more than `limit`. A failing model leaves the rules result as it is. */
export async function refine(pages: readonly LaidPage[], found: HeadingResult, model: StructureModelPort | null, limit: number): Promise<Refined> {
  const doubts = doubtsOf(pages, found);
  const take = model ? [...doubts].sort((a, b) => a.confidence - b.confidence).slice(0, Math.max(0, limit)) : [];
  const ai: AiUse = { model: model?.id ?? null, asked: take.length, changed: 0, skipped: doubts.length - take.length, limit, failed: null };
  if (!model || !take.length) return { found, ai };
  try {
    const verdicts = (await model.judge(take)).filter((v) => take.some((d) => d.id === v.id));
    const now = applyVerdicts(pages, found, verdicts);
    ai.changed = verdicts.filter((v) => (found.headings.some((h) => h.id === v.id)) !== v.heading).length;
    return { found: now, ai };
  } catch (e) { return { found, ai: { ...ai, failed: (e as Error).message || 'model failed' } }; }
}

/** A stand-in for the model of the gateway, until a real one is connected: a short line that starts with a capital and has no sentence ending is a heading of the second level. */
export class StandInStructureModel implements StructureModelPort {
  readonly id = 'stand-in-structure-1';
  async judge(doubts: readonly Doubt[]): Promise<Verdict[]> {
    return doubts.map((d) => ({ id: d.id, heading: d.text.length <= 80 && d.text.split(/\s+/).length <= 12 && !ENDS.test(d.text) && /^\p{Lu}/u.test(d.text), level: 2 }));
  }
}
export type { Origin };
