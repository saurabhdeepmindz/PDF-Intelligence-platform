/**
 * @file    canonical-output.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Canonical structured output. In plain words: the structure of a document in one documented, versioned shape made of the document, its sections and the blocks in them. Every block carries its page and place so it can be traced to the source. The same content can be given as Markdown or HTML. A caller may ask for a schema version; the versions on offer are listed here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/canonical-output.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-006
 * @ac       AC-STR-21, AC-STR-22, AC-STR-23, AC-STR-24
 * @contract API-CNT-06
 * @subtask  ST-STR01-006-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';
import type { ChunkReport } from './chunking';
import type { HeadingResult, Origin } from './heading-hierarchy';
import type { AiUse } from './hybrid-structure';
import type { Influence } from './learning';
import type { Numbering, Observation } from './numbering';
import type { Association } from './section-association';

/** The schema versions on offer. An older version stays on offer for an agreed period after a new one is published (Suggested: 12 months). */
export const SCHEMA_VERSIONS: readonly string[] = ['1.0'];
export const LATEST_SCHEMA = '1.0';
export const FORMATS = ['json', 'markdown', 'html'] as const;
export type Format = (typeof FORMATS)[number];

export interface CanonicalBlock { blockId: string; type: string; text: string; page: number; bbox: BoundingBox; order: number; confidence: number; needsReview: boolean; reason: string | null }
export interface CanonicalHeading { blockId: string; text: string; page: number; bbox: BoundingBox; source: string; origin: Origin; confidence: number }
export interface CanonicalSection { sectionId: string; parentId: string | null; level: number; /** how sure the platform is of this node: that of its heading, or 1 for the opening section */ confidence: number; number: { printed: string; label: string; keyword: string | null } | null; title: string | null; heading: CanonicalHeading | null; blocks: CanonicalBlock[]; children: string[] }
export interface CanonicalDocument {
  schemaVersion: string;
  document: { id: string; version: number; title: string | null; pageCount: number };
  notes: string[];
  sections: CanonicalSection[];
  observations: Observation[];
  processing: { ai: AiUse; chunks: ChunkReport; flagBelow: number; flagged: number; typeProfile: { code: string; version: number; docType: string } | null; learned: Influence[] };
}
export interface CanonicalInput { documentId: string; version: number; pageCount: number; fallbackTitle: string | null; found: HeadingResult; association: Association; numbering: Numbering; ai: AiUse; chunks: ChunkReport; flagBelow: number; typeProfile?: { code: string; version: number; docType: string } | null; learned?: Influence[] }

/** Joins the stages of the structuring into the canonical document. */
export function buildCanonical(i: CanonicalInput): CanonicalDocument {
  const nums = new Map(i.numbering.entries.map((e) => [e.headingId, e]));
  const heads = new Map(i.found.headings.map((h) => [h.id, h]));
  const sections = i.association.sections.map((s): CanonicalSection => {
    const h = s.heading ? heads.get(s.heading.id) ?? s.heading : null, n = h ? nums.get(h.id) : undefined;
    return {
      sectionId: s.id, parentId: s.parentId, level: s.level, confidence: h ? h.confidence : 1,
      number: n?.printed && n.label ? { printed: n.printed, label: n.label, keyword: n.keyword } : null,
      title: h ? (n?.printed ? n.title : h.text) : null,
      heading: h ? { blockId: h.id, text: h.text, page: h.page, bbox: h.bbox, source: h.source, origin: h.origin ?? 'rules', confidence: h.confidence } : null,
      blocks: s.items.map((b) => ({ blockId: b.id, type: b.kind, text: b.text, page: b.page, bbox: b.bbox, order: b.order, confidence: b.confidence, needsReview: b.review, reason: b.reason })),
      children: i.association.sections.filter((c) => c.parentId === s.id).map((c) => c.id),
    };
  });
  return {
    schemaVersion: LATEST_SCHEMA,
    document: { id: i.documentId, version: i.version, title: i.found.title?.text ?? i.fallbackTitle, pageCount: i.pageCount },
    notes: i.found.note ? [i.found.note] : [],
    sections, observations: i.numbering.observations,
    processing: { ai: i.ai, chunks: i.chunks, flagBelow: i.flagBelow, flagged: i.association.flagged, typeProfile: i.typeProfile ?? null, learned: i.learned ?? [] },
  };
}

const depth = (d: CanonicalDocument, s: CanonicalSection): number => Math.min(6, s.level + (d.document.title ? 1 : 0));
const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** The same content as Markdown: the title as the first level, each heading one level below its own level. */
export function toMarkdown(d: CanonicalDocument): string {
  const out: string[] = [];
  if (d.document.title) out.push(`# ${d.document.title}`);
  for (const s of d.sections) {
    if (s.heading) out.push(`${'#'.repeat(Math.max(1, depth(d, s)))} ${s.heading.text}`);
    for (const b of s.blocks) out.push(b.type === 'caption' ? `*${b.text}*` : b.type === 'footnote' ? `> ${b.text}` : b.text);
  }
  return `${out.join('\n\n')}\n`;
}

/** The same content as HTML; every text is escaped. */
export function toHtml(d: CanonicalDocument): string {
  const out: string[] = [];
  if (d.document.title) out.push(`<h1>${esc(d.document.title)}</h1>`);
  for (const s of d.sections) {
    if (s.heading) out.push(`<h${Math.max(1, depth(d, s))} id="${esc(s.sectionId)}">${esc(s.heading.text)}</h${Math.max(1, depth(d, s))}>`);
    for (const b of s.blocks) out.push(`<p class="${esc(b.type)}" id="${esc(b.blockId)}">${esc(b.text)}</p>`);
  }
  return `${out.join('\n')}\n`;
}
