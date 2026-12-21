/**
 * @file    ocr-for-scanned-pages.dto.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The answer shape of the text-recognition route (names in snake_case, as the contract says).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-04
 */


import type { OcrView } from '@pdf/documents';

export class OcrForScannedPagesDto {
  static toOcr(v: OcrView): Record<string, unknown> {
    return {
      document_id: v.documentId, version: v.version, engine: v.engine, settings: v.settings, routing: { mode: v.routing.mode, forced_pages: v.routing.forcedPages }, position_unit: 'pt', position_origin: 'top-left', page_count: v.pageCount, recognised_at: v.recognisedAt.toISOString(),
      review: { threshold: v.review.threshold, flag_count: v.review.flagCount, open_count: v.review.openCount, truncated: v.review.truncated, flags: v.review.flags.map((f) => ({ page: f.page, word: f.word, region: f.region, score: f.score, reason: f.reason, status: f.status })), corrections: v.review.corrections.map((c) => ({ page: c.page, word: c.word, original_text: c.original, text: c.text, changed_by: c.by, changed_at: c.at })) },
      pages: v.pages.map((p) => ({
        page: p.page, width: p.width, height: p.height, status: p.status, source: p.source, cleanup: p.cleanup, languages: p.languages, reason: p.reason, engine: p.engine, settings: p.settings, mean_confidence: p.meanConfidence,
        signatures: p.signatures ? p.signatures.map((s) => ({ bbox: s.bbox })) : null, signature_present: p.signatures ? p.signatures.length > 0 : null,
        words: p.words.map((w) => ({ text: w.text, confidence: w.confidence, kind: w.kind ?? 'printed', language: w.language ?? null, corrected: w.corrected ?? false, original_text: w.original ?? null, bbox: w.bbox })),
      })),
    };
  }
}
