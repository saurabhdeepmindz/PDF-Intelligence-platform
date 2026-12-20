/**
 * @file    properties-reader.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Reads the properties a file says about itself. In plain words: author, title, dates, producer, language, version and page size are taken from the information of the file; a property the file does not carry stays empty and is shown as not available, never guessed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/properties-reader.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-007
 * @ac       AC-EXT-26, AC-EXT-27, AC-EXT-28
 * @contract API-CNT-02
 * @subtask  ST-EXT01-007-BE-01
 */


import type { DocumentProperties, PageContent } from './content-model';
import { catalogOf, decodeText, refs, stringValue } from './pdf-objects';
import type { PdfObject } from './pdf-objects';

const MAX_TEXT = 1000;

/** A PDF date (D:YYYYMMDDHHmmSSOHH'mm') as ISO 8601 text; null when it is not a date. */
export function isoDate(raw: string | undefined): string | null {
  const m = /^D?:?(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?(\d{2})?(?:([Zz+-])(\d{2})?'?(\d{2})?'?)?$/.exec((raw ?? '').trim());
  if (!m) return null;
  const [y, mo = '01', d = '01', h = '00', mi = '00', s = '00'] = [m[1], m[2], m[3], m[4], m[5], m[6]];
  if (+mo < 1 || +mo > 12 || +d < 1 || +d > 31 || +h > 23 || +mi > 59 || +s > 59) return null;
  const zone = !m[7] || m[7].toUpperCase() === 'Z' ? 'Z' : `${m[7]}${m[8] ?? '00'}:${m[9] ?? '00'}`;
  return `${y}-${mo}-${d}T${h}:${mi}:${s}${zone}`;
}

const clean = (v: string | undefined): string | null => {
  const t = v === undefined ? '' : decodeText(v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, MAX_TEXT);
  return t === '' ? null : t;
};

export function readProperties(objects: Map<number, PdfObject>, text: string, first: PageContent | undefined): DocumentProperties {
  const info = objects.get(refs(/\/Info\s+\d+\s+\d+\s+R/.exec(text.slice(-4096))?.[0] ?? '')[0] ?? -1)?.dict ?? '';
  const lang = clean(stringValue(catalogOf(objects, text)?.dict ?? '', 'Lang'));
  return {
    title: clean(stringValue(info, 'Title')), author: clean(stringValue(info, 'Author')), subject: clean(stringValue(info, 'Subject')), keywords: clean(stringValue(info, 'Keywords')),
    creator: clean(stringValue(info, 'Creator')), producer: clean(stringValue(info, 'Producer')),
    created: isoDate(stringValue(info, 'CreationDate')), modified: isoDate(stringValue(info, 'ModDate')),
    language: lang, pdfVersion: /^%PDF-(\d\.\d)/.exec(text.slice(0, 1024).slice(Math.max(0, text.slice(0, 1024).indexOf('%PDF-'))))?.[1] ?? null,
    pageSize: first ? { width: first.width, height: first.height, unit: 'pt' } : null,
  };
}
