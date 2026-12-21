/**
 * @file    ocr-model.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The shapes of a text-recognition result. In plain words: a scanned page gives words, each with its place on the page (points from the top left corner) and a confidence from 0 to 1; each page also says how it was handled, which engine and settings produced it, and, when it could not be read, why in plain words.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/ocr-model.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';

/** One recognised word with its box and a confidence from 0 (no trust) to 1 (certain). */
export interface OcrWord { text: string; bbox: BoundingBox; confidence: number; language?: string | null; /** printed unless the engine read it as handwriting */ kind?: 'printed' | 'handwritten'; /** set when a reviewer corrected the word: the text is the correction and `original` is what the engine read */ corrected?: boolean; original?: string }
/** Where a signature sits on a page. Only the place is kept: the platform never says whose it is. */
export interface Signature { bbox: BoundingBox }
/** recognised: words were read from a picture; text_layer: the page already has text, so nothing was recognised; blank: nothing to read; unreadable: the page could not be read (see reason). */
export type OcrPageStatus = 'recognised' | 'text_layer' | 'blank' | 'unreadable' | 'skipped';
/** Where the text of a page came from: the file itself or text recognition; null when the page has none. */
export type OcrSource = 'file' | 'recognition' | null;
export type OcrSettings = Record<string, string | number | boolean>;
export interface OcrPage { page: number; width: number; height: number; status: OcrPageStatus; source: OcrSource; cleanup: string[]; reason: string | null; engine: string; settings: OcrSettings; meanConfidence: number | null; languages: string[]; words: OcrWord[]; /** where signatures sit; absent when handwriting was not asked for */ signatures?: Signature[] }
/** A picture as grey levels, 0 (black) to 255 (white), row by row from the top. */
export interface GrayImage { width: number; height: number; pixels: Uint8Array }

/** The engine that reads words from a picture. A real engine replaces the stand-in; only this shape is relied on. Boxes are in picture pixels. */
export interface OcrEnginePort { readonly id: string; readonly settings: OcrSettings; /** The codes of the language packs the engine has active. */ readonly languages: readonly string[]; recognise(image: GrayImage, languages: readonly string[]): Promise<OcrWord[]> }

/** Chooses the engine of a request: the one the request names, else the tenant's choice, else the platform default. Throws an error whose message says why none can be used. */
export interface OcrEngineChooser { choose(tenantId: string, requested?: string): Promise<OcrEnginePort> }

/** A picture the engine cannot open; `reason` is plain words. */
export class ImageUnreadable extends Error {
  constructor(readonly reason: string) { super('IMAGE_UNREADABLE'); }
}

/** A correction of one word by a reviewer: which word (page and position on the page), what the engine read, the correction, who made it and when. */
export interface OcrCorrection { page: number; word: number; original: string; text: string; by: string; at: string }
export interface OcrResultRow { tenantId: string; documentId: string; version: number; engine: string; settings: OcrSettings; pageCount: number; pages: OcrPage[]; corrections: OcrCorrection[]; recognisedAt: Date }
