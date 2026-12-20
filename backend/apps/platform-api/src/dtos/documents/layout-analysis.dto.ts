/**
 * @file    layout-analysis.dto.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The shape of the answer of the layout route. In plain words: for each page its size, body size and columns, and for each block its id, type, confidence, column, text, box and font; and the list of styles of the document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/layout-analysis.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-002
 * @ac       AC-EXT-06, AC-EXT-07, AC-EXT-08, AC-EXT-09, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-02
 * @subtask  ST-EXT01-002-BE-04
 */


import type { DocumentProperties, LayoutView } from '@pdf/documents';

const NOT_AVAILABLE = 'not available';
const shown = (v: string | null): string => v ?? NOT_AVAILABLE;

/** What the file says about itself; a property the file does not carry reads 'not available' and is never guessed. */
function propertiesOf(p: DocumentProperties | null): Record<string, unknown> {
  const q = p ?? { title: null, author: null, subject: null, keywords: null, creator: null, producer: null, created: null, modified: null, language: null, pdfVersion: null, pageSize: null };
  return { title: shown(q.title), author: shown(q.author), subject: shown(q.subject), keywords: shown(q.keywords), creator: shown(q.creator), producer: shown(q.producer), created: shown(q.created), modified: shown(q.modified), language: shown(q.language), pdf_version: shown(q.pdfVersion), page_size: q.pageSize ?? NOT_AVAILABLE };
}

export class LayoutAnalysisDto {
  static toLayout(v: LayoutView): Record<string, unknown> {
    return {
      document_id: v.documentId, version: v.version, engine: v.engine, position_unit: v.unit, position_origin: v.origin, page_count: v.pageCount, extracted_at: v.extractedAt.toISOString(),
      pages: v.pages.map((p) => ({
        page: p.page, width: p.width, height: p.height, body_size: p.bodySize, columns: p.columns, unreadable: p.unreadable ?? null,
        blocks: p.blocks.map((b) => ({
          block_id: b.id, type: b.type, confidence: b.confidence, needs_review: b.review, column: b.column, text: b.text, script: b.script ?? 'unknown', language: b.language ?? null, direction: b.direction ?? 'ltr', bbox: b.bbox,
          font: { typeface: b.font.typeface, size: b.size, bold: b.font.bold, italic: b.font.italic, color: b.font.color },
        })),
      })),
      outline: {
        source: v.outline.source, tagged: v.outline.tagged,
        message: v.outline.source === 'none' ? 'The file has no bookmarks and no tagged headings; detect the structure instead.' : null,
        bookmarks: v.outline.items.map((i) => ({ title: i.title, level: i.level, page: i.page })),
        tagged_headings: v.outline.tagHeadings.map((h) => ({ role: h.role, level: h.level, page: h.page, title: h.title ?? null })),
      },
      properties: propertiesOf(v.properties),
      formulae: v.formulae.map((f) => ({ page: f.page, bbox: f.bbox, text: f.text, latex: f.latex, structure: f.structure, confidence: f.confidence, needs_review: f.needsReview, reason: f.reason })),
      links: v.links.map((l) => ({ kind: l.kind, page: l.page, bbox: l.bbox, text: l.text, target: l.target, target_page: l.targetPage ?? null, scheme: l.scheme ?? null })),
      styles: v.styles.map((s) => ({ typeface: s.typeface, size: s.size, bold: s.bold, italic: s.italic, color: s.color, characters: s.characters })),
    };
  }
}
