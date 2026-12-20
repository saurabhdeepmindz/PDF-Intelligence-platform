/**
 * @file    text-extraction.dto.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The shape of the answer of the text route. In plain words: the document and version, the unit and origin of the positions, and for each page its size and its text blocks with their boxes; a page that could not be read fully carries the reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/text-extraction.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-04
 */


import type { TextView } from '@pdf/documents';

export class TextExtractionDto {
  static toText(v: TextView): Record<string, unknown> {
    return {
      document_id: v.documentId, version: v.version, engine: v.engine, position_unit: v.unit, position_origin: v.origin, page_count: v.pageCount, extracted_at: v.extractedAt.toISOString(), noise_removal: v.noiseRemoval,
      removed: v.removed.map((r) => ({ page: r.page, kind: r.kind, text: r.text, bbox: r.bbox })),
      pages: v.pages.map((p) => ({
        page: p.page, width: p.width, height: p.height, body_size: p.bodySize, unreadable: p.unreadable ?? null,
        blocks: p.blocks.map((b) => ({ text: b.text, script: b.script ?? 'unknown', language: b.language ?? null, direction: b.direction ?? 'ltr', bbox: b.bbox, font: { typeface: b.font.typeface, size: b.size, bold: b.font.bold, italic: b.font.italic, color: b.font.color }, cues: { relative_size: b.cues.relativeSize, larger_than_body: b.cues.larger, emphasised: b.cues.emphasised } })),
      })),
    };
  }
}
