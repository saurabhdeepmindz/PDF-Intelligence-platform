/**
 * @file    link-reader.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Reads the links of a page. In plain words: lists the link areas of a page with the address or the page each leads to and the text under the area; an address is only written down, never opened.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/link-reader.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-006
 * @ac       AC-EXT-22, AC-EXT-23, AC-EXT-24, AC-EXT-25
 * @contract API-CNT-02
 * @subtask  ST-EXT01-006-BE-02
 */


import type { LinkItem } from './content-model';
import type { Run } from './content-stream';
import type { DestinationResolver } from './destinations';
import { refs, stringValue, value } from './pdf-objects';
import type { PdfObject } from './pdf-objects';

const MAX_LINKS = 20_000;
const MAX_ADDRESS = 2048;
const round = (n: number): number => Math.round(n * 100) / 100;

export interface PageGeometry { height: number; left: number; bottom: number }

/** The link areas of one page: external addresses, and links to a page of the same file. */
export function readLinks(objects: Map<number, PdfObject>, pageDict: string, page: number, geo: PageGeometry, runs: Run[], resolve: DestinationResolver): LinkItem[] {
  const list = value(pageDict, 'Annots') ?? '';
  const direct = /^\d+\s+\d+\s+R$/.test(list.trim()) ? objects.get(refs(list)[0])?.dict ?? '' : list;
  const out: LinkItem[] = [];
  for (const n of refs(direct)) {
    const d = objects.get(n)?.dict ?? '';
    if (!/\/Subtype\s*\/Link(?![A-Za-z])/.test(d) || out.length >= MAX_LINKS) continue;
    const rect = (/\/Rect\s*\[([^\]]*)\]/.exec(d)?.[1] ?? '').trim().split(/\s+/).map(Number);
    if (rect.length !== 4 || !rect.every(Number.isFinite)) continue;
    const [x0, x1] = [Math.min(rect[0], rect[2]), Math.max(rect[0], rect[2])], [y0, y1] = [Math.min(rect[1], rect[3]), Math.max(rect[1], rect[3])];
    const act = value(d, 'A') ?? '';
    const action = /^\d+\s+\d+\s+R$/.test(act.trim()) ? objects.get(refs(act)[0])?.dict ?? '' : act;
    const bbox = { x: round(x0 - geo.left), y: round(geo.height - (y1 - geo.bottom)), width: round(x1 - x0), height: round(y1 - y0) };
    const text = runs.filter((r) => r.x < x1 && r.x + r.width > x0 && r.y - 0.2 * r.size < y1 && r.y + 0.8 * r.size > y0).sort((a, b) => b.y - a.y || a.x - b.x).map((r) => r.text.trim()).join(' ').replace(/\s+/g, ' ').trim();
    const uri = stringValue(action.replace(/\/S\s*\/URI/, ''), 'URI');
    if (uri !== undefined) {
      const address = uri.slice(0, MAX_ADDRESS);
      out.push({ kind: 'external', page, bbox, text, target: address, scheme: /^([a-z][a-z0-9+.-]*):/i.exec(address)?.[1].toLowerCase() ?? 'none' });
      continue;
    }
    const to = resolve(/\/S\s*\/GoTo/.test(action) ? value(action, 'D') : value(d, 'Dest'));
    if (to > 0) out.push({ kind: 'internal', page, bbox, text, target: null, targetPage: to });
  }
  return out;
}
