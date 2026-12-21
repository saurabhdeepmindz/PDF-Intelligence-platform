/**
 * @file    in-memory-ocr.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * An in-memory store of text-recognition results for tests (no database).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-03
 */


import type { OcrCorrection, OcrResultRow, OcrResultsRepository } from '../repositories/ocr-results';

export class InMemoryOcrResults implements OcrResultsRepository {
  readonly rows = new Map<string, OcrResultRow>();
  async find(tenantId: string, documentId: string, version: number): Promise<OcrResultRow | undefined> {
    const r = this.rows.get(`${documentId}:${version}`);
    return r && r.tenantId === tenantId ? r : undefined;
  }
  async store(row: Omit<OcrResultRow, 'recognisedAt' | 'corrections'>): Promise<OcrResultRow> {
    const saved = { ...row, corrections: [], recognisedAt: new Date() };
    this.rows.set(`${row.documentId}:${row.version}`, saved);
    return saved;
  }
  async addCorrection(tenantId: string, documentId: string, version: number, c: OcrCorrection): Promise<OcrResultRow | undefined> {
    const r = await this.find(tenantId, documentId, version);
    if (!r) return undefined;
    r.corrections = [...r.corrections, c];
    return r;
  }
}
