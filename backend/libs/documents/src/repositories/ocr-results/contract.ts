/**
 * @file    contract.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The store of text-recognition results. In plain words: the result is kept per tenant, document and version; a newer reading (another engine or other settings) takes the place of the kept one.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/repositories/ocr-results/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-03
 */


import type { OcrCorrection, OcrResultRow } from '../../ocr/ocr-model';

export type { OcrCorrection, OcrResultRow };

export interface OcrResultsRepository {
  /** The result kept for this version of this tenant's document; undefined when none is kept. */
  find(tenantId: string, documentId: string, version: number): Promise<OcrResultRow | undefined>;
  /** Keeps the result, or puts it in place of the one kept before. */
  store(row: Omit<OcrResultRow, 'recognisedAt' | 'corrections'>): Promise<OcrResultRow>;
  /** Adds a correction to the result kept; undefined when none is kept. Earlier corrections stay. */
  addCorrection(tenantId: string, documentId: string, version: number, correction: OcrCorrection): Promise<OcrResultRow | undefined>;
}
