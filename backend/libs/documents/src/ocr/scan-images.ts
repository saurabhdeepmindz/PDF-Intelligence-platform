/**
 * @file    scan-images.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Finds the picture of each page. In plain words: for every page of a PDF it gives the page size and the largest picture on the page as grey levels, or says in plain words why the picture cannot be opened (a format the engine does not read, a damaged picture).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/scan-images.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-05
 */


import { pageList, resolveRef } from '../extraction/page-tree';
import { decoded, readObjects, value } from '../extraction/pdf-objects';
import type { PdfObject } from '../extraction/pdf-objects';
import type { GrayImage } from './ocr-model';

const MAX_PAGES = 3000;
const MAX_PIXELS = 40_000_000;
export interface ScanPage { page: number; width: number; height: number; image?: GrayImage; problem?: string }

const sizeOf = (box: string): [number, number] => {
  const n = (/\[([^\]]*)\]/.exec(box)?.[1] ?? '0 0 612 792').trim().split(/\s+/).map(Number);
  return n.length === 4 && n.every(Number.isFinite) ? [Math.abs(n[2] - n[0]), Math.abs(n[3] - n[1])] : [612, 792];
};

function open(o: PdfObject): GrayImage | string {
  const w = Number(value(o.dict, 'Width')), h = Number(value(o.dict, 'Height'));
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || w * h > MAX_PIXELS) return 'the picture has a size that the engine does not accept';
  const filter = value(o.dict, 'Filter') ?? '';
  if (/DCT|JPX|CCITT|JBIG|LZW|RunLength/.test(filter)) return `the picture uses a format that the stand-in engine does not open (${filter.replace(/[/\[\]]/g, ' ').trim()})`;
  const space = value(o.dict, 'ColorSpace') ?? '';
  const comps = /DeviceGray|\/G\b/.test(space) ? 1 : /DeviceRGB|\/RGB\b/.test(space) ? 3 : 0;
  if (!comps || Number(value(o.dict, 'BitsPerComponent')) !== 8) return 'the picture is not an 8-bit grey or colour picture, which is all that the stand-in engine opens';
  const data = decoded(o);
  if (!data || data.length < w * h * comps) return 'the picture data is damaged or cut short';
  const pixels = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i += 1) pixels[i] = comps === 1 ? data[i] : Math.round(0.299 * data[3 * i] + 0.587 * data[3 * i + 1] + 0.114 * data[3 * i + 2]);
  return { width: w, height: h, pixels };
}

/** The pages of the file with the largest picture of each. */
export function scanPages(bytes: Buffer): ScanPage[] {
  const objects = readObjects(bytes);
  return pageList(objects, bytes.toString('latin1')).slice(0, MAX_PAGES).map((p, i) => {
    const [width, height] = sizeOf(resolveRef(objects, p.inherited.box));
    const resources = resolveRef(objects, p.inherited.resources);
    const xo = resolveRef(objects, value(resources, 'XObject'));
    const pictures = [...xo.matchAll(/\/[^\s/<>[\]()]+\s+(\d+)\s+\d+\s+R/g)].map((m) => objects.get(Number(m[1]))).filter((o): o is PdfObject => !!o && /\/Subtype\s*\/Image/.test(o.dict));
    const area = (o: PdfObject): number => (Number(value(o.dict, 'Width')) || 0) * (Number(value(o.dict, 'Height')) || 0);
    const best = pictures.sort((a, b) => area(b) - area(a))[0];
    if (!best) return { page: i + 1, width, height };
    const r = open(best);
    return typeof r === 'string' ? { page: i + 1, width, height, problem: r } : { page: i + 1, width, height, image: r };
  });
}
