/**
 * @file    image-extraction.dto.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * The shape of the pictures answer. In plain words: every picture with its page, place, size, kind, caption, a small preview and its review flag, and one picture as a file when asked for.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/image-extraction.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-002
 * @ac       AC-RCH-06, AC-RCH-07, AC-RCH-08, AC-RCH-09
 * @contract API-CNT-04
 * @subtask  ST-RCH01-002-BE-04
 */


import type { ImageAnswer, ImageEntry, ImagePiece } from '@pdf/documents';

const point = (b: { x: number; y: number; width: number; height: number }) => ({ x: b.x, y: b.y, width: b.width, height: b.height });
const piece = (p: ImagePiece) => ({ media_type: p.mediaType, encoding: p.encoding, width: p.width, height: p.height, size_bytes: p.sizeBytes, shrunk: p.shrunk, content: p.content });
const entry = (i: ImageEntry) => ({
  image_id: i.id, page: i.page, bbox: i.bbox ? point(i.bbox) : null, width: i.width, height: i.height, color_space: i.colorSpace, bits_per_component: i.bitsPerComponent, filter: i.filter, kind: i.kind,
  caption: i.caption ? { text: i.caption.text, block_id: i.caption.blockId } : null, format: i.format, size_bytes: i.sizeBytes, sha256: i.sha256, needs_review: i.needsReview, reason: i.reason,
  preview: i.preview ? piece(i.preview) : null, preview_reason: i.previewReason,
});

export const ImageExtractionDto = {
  toImages(a: ImageAnswer): Record<string, unknown> {
    return {
      document_id: a.documentId, version: a.version, image_count: a.images.length, truncated: a.truncated, note: a.note, images: a.images.map(entry),
      barcode_note: a.barcodeNote, barcodes_truncated: a.barcodesTruncated,
      barcodes: a.barcodes.map((b) => ({ barcode_id: b.id, type: b.type, text: b.text, decoded: b.decoded, page: b.page, bbox: b.bbox ? point(b.bbox) : null, source: b.source, image_id: b.imageId, reason: b.reason, version: b.version, repaired_codewords: b.repaired })),
      chart_note: a.chartNote, charts_truncated: a.chartsTruncated,
      charts: a.charts.map((c) => ({ chart_id: c.id, page: c.page, bbox: point(c.bbox), caption: c.caption, image_id: c.imageId, chart_type: c.chartType, description: c.description, data: c.data.map((d) => ({ label: d.label, value: d.value, estimate: d.estimate })), estimate: c.estimate, confidence: c.confidence, needs_review: c.needsReview, reason: c.reason, model: c.model })),
      file: a.file ? { image_id: a.file.imageId, variant: a.file.variant, file_name: a.file.fileName, ...piece(a.file.piece) } : null,
    };
  },
};
