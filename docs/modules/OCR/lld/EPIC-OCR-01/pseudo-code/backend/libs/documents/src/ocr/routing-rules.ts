/**
 * @file    routing-rules.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The rules of automatic routing. In plain words: a page that already holds usable text keeps its own text; a page that is only a picture is recognised; a caller may force recognition on chosen pages (a list such as 1,3-5) or switch routing off (then every page with a picture is recognised, or only the chosen pages when some are named). Each page records where its text came from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/routing-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-003
 * @ac       AC-OCR-06, AC-OCR-07, AC-OCR-08, AC-OCR-09, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-003-BE-01
 */


import type { FieldRule } from '@pdf/security';
import type { PageContent } from '../extraction/content-model';
import type { ScanPage } from './scan-images';

export type RoutingMode = 'auto' | 'off';
export interface Routing { mode: RoutingMode; forced: ReadonlySet<number> | null; spec: string }
export type Route = { do: 'recognise' } | { do: 'keep_text'; reason: string } | { do: 'skip'; reason: string };

const LIST = /^\d{1,5}(-\d{1,5})?(,\d{1,5}(-\d{1,5})?){0,49}$/;
const MIN_CHARS = 3;
/** The query of the recognition route: routing is automatic unless it is switched off, and pages may be named for recognition. */
export const ROUTING_QUERY: Readonly<Record<string, FieldRule>> = {
  routing: { type: 'enum', values: ['auto', 'off'], optional: true },
  pages: { type: 'string', min: 1, max: 200, pattern: LIST, optional: true },
};

/** The routing a request asks for; the pages are checked against the number of pages of the document. Throws a message naming the problem. */
export function routingOf(query: unknown, pageCount: number): Routing {
  const q = (query ?? {}) as { routing?: string; pages?: string };
  let forced: Set<number> | null = null;
  if (q.pages) {
    forced = new Set<number>();
    for (const part of q.pages.split(',')) {
      const [a, b] = part.split('-').map(Number);
      const to = b ?? a;
      if (a < 1 || to < a || to > pageCount) throw new Error(`page ${part} is not in the document (it has ${pageCount})`);
      for (let p = a; p <= to; p += 1) forced.add(p);
    }
  }
  return { mode: q.routing === 'off' ? 'off' : 'auto', forced, spec: forced ? [...forced].join(',') : 'none' };
}

/** True when the page holds text a reader can use: some letters or digits and no part it could not decode. */
export function hasUsableText(page: PageContent): boolean {
  const chars = page.blocks.map((b) => b.text).join('').match(/[\p{L}\p{N}]/gu)?.length ?? 0;
  return chars >= MIN_CHARS && !page.unreadable;
}

/** What to do with one page. */
export function routeOf(page: PageContent, scan: ScanPage | undefined, r: Routing): Route {
  const forced = r.forced?.has(page.page) ?? false;
  if (r.mode === 'off' && r.forced && !forced) return { do: 'skip', reason: 'routing is off and this page was not named' };
  if (forced || r.mode === 'off') return { do: 'recognise' };
  return hasUsableText(page) ? { do: 'keep_text', reason: 'the page already has text; nothing was recognised' } : { do: 'recognise' };
}
