/**
 * @file    page-tree.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Lists the pages of a PDF in order. In plain words: walks the page tree of the file (with the resources and the page box a page inherits from its parents) and gives the pages; shared by the text reader and the scan reader.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-05
 */


import { refs, value } from './pdf-objects';
import type { PdfObject } from './pdf-objects';

export interface Inherited { resources?: string; box?: string }
export interface PageRef { obj: PdfObject; inherited: Inherited }

/** The pages of the file in order. A file whose page tree is missing is read by looking for page objects. */
export function pageList(objects: Map<number, PdfObject>, text: string): PageRef[] {
  const out: PageRef[] = [];
  const seen = new Set<number>();
  const walk = (num: number, inherited: Inherited, depth: number): void => {
    const o = objects.get(num);
    if (!o || seen.has(num) || depth > 32) return;
    seen.add(num);
    const here: Inherited = { resources: value(o.dict, 'Resources') ?? inherited.resources, box: value(o.dict, 'MediaBox') ?? inherited.box };
    const kids = value(o.dict, 'Kids');
    if (kids !== undefined && !/\/Type\s*\/Page(?![A-Za-z])/.test(o.dict)) { for (const k of refs(kids)) walk(k, here, depth + 1); return; }
    out.push({ obj: o, inherited: here });
  };
  const rootNum = [...text.matchAll(/\/Root\s+(\d+)\s+\d+\s+R/g)].pop()?.[1];
  const pagesNum = /\/Pages\s+(\d+)\s+\d+\s+R/.exec(objects.get(Number(rootNum))?.dict ?? '')?.[1];
  if (pagesNum) walk(Number(pagesNum), {}, 0);
  if (!out.length) {
    for (const o of [...objects.values()].sort((a, b) => a.num - b.num)) if (/\/Type\s*\/Page(?![A-Za-z])/.test(o.dict)) out.push({ obj: o, inherited: { resources: value(o.dict, 'Resources'), box: value(o.dict, 'MediaBox') } });
  }
  return out;
}

/** The text an indirect reference ("5 0 R") points to, or the text itself when it is not a reference. */
export function resolveRef(objects: Map<number, PdfObject>, v: string | undefined): string {
  const r = v && /^(\d+)\s+\d+\s+R$/.exec(v.trim());
  return r ? objects.get(Number(r[1]))?.dict ?? '' : v ?? '';
}
