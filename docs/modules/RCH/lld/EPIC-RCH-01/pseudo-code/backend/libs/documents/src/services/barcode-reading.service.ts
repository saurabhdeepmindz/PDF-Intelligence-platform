/**
 * @file    barcode-reading.service.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Bar codes and QR codes. In plain words: finds the codes of a document, both those placed as pictures and those drawn on the page, reads each one with the platform's own reader, and gives the type, text, page and place of every code; a code that is found but cannot be read is listed with the reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/services/barcode-reading.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23, AC-RCH-24, AC-RCH-25
 * @contract API-CNT-04
 * @subtask  ST-RCH01-006-BE-03
 */


import { findCodes } from '../barcodes/barcode-finder';
import type { CodeItem, Source } from '../barcodes/barcode-finder';
import { readDrawn } from '../barcodes/vector-shapes';
import type { PageImage } from '../images/image-reader';

export interface CodeResult { codes: CodeItem[]; truncated: boolean; note: string | null; unopened: number }

/**
 * BarcodeReadingService
 * Holds the business rules of the story.
 * In plain words: reads the QR codes and bar codes of a document.
 *
 * @rtm      epic EPIC-RCH-01; stories US-RCH01-006; contracts API-CNT-04
 * @story    US-RCH01-006
 * @contract API-CNT-04
 * @ac       AC-RCH-23, AC-RCH-24, AC-RCH-25
 */
export class BarcodeReadingService {
  /** @ac AC-RCH-23, AC-RCH-24, AC-RCH-25 */
  read(bytes: Buffer, images: readonly PageImage[], range: readonly [number, number] | null): CodeResult {
    const sources: Source[] = [
      ...images.filter((i) => i.raw).map((i): Source => ({ page: i.page, bbox: i.bbox, raw: i.raw as NonNullable<PageImage['raw']>, source: 'image', imageId: `i${i.index}` })),
      ...readDrawn(bytes).map((d): Source => ({ page: d.page, bbox: d.bbox, raw: d.raw, source: 'vector', imageId: null })),
    ].filter((s) => !range || (s.page >= range[0] && s.page <= range[1]));
    const found = findCodes(sources);
    const unopened = images.filter((i) => !i.raw && (!range || (i.page >= range[0] && i.page <= range[1]))).length;   // pictures that cannot be opened here are not searched
    const none = found.codes.length === 0 ? `no bar code or QR code was found${unopened ? `; ${unopened} picture${unopened === 1 ? '' : 's'} could not be opened and ${unopened === 1 ? 'was' : 'were'} not searched` : ''}` : null;
    return { codes: found.codes, truncated: found.truncated, unopened, note: none ?? (found.truncated ? 'only the first 200 codes are listed' : null) };
  }
}
