/**
 * @file    index.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/tenancy/src/repositories/ocr-for-scanned-pages/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-OCR01-002
 * @subtask ST-OCR01-002-BE-03
 */

export * from './contract';
export * from './database';
