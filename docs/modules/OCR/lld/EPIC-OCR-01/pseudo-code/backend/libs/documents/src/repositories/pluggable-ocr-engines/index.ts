/**
 * @file    index.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Public entry of the store of the text-recognition engines.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/repositories/pluggable-ocr-engines/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-008
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-06
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @subtask  ST-OCR01-008-BE-03
 */


export * from './contract';
export { PrismaPluggableOcrEnginesRepository } from './database';
