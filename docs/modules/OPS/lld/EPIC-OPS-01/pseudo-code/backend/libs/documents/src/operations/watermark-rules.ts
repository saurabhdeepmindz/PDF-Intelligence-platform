/**
 * @file    watermark-rules.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The rules of watermarking and stamping. In plain words: the stamps a caller may add (text or image watermark, header, footer, page number, Bates number), where they go, how big, how see-through and on which pages; every setting is checked and nothing else is accepted.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/operations/watermark-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-004
 * @ac       AC-OPS-13, AC-OPS-14, AC-OPS-15, AC-OPS-16, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-22
 * @subtask  ST-OPS01-004-BE-01
 */


import type { FieldProblem } from '@pdf/security';
import { RANGE, fail, resolveRanges } from './merge-split-rules';

export const MAX_STAMPS = 10;
export const MAX_IMAGE_BYTES = 512 * 1024;
export const STAMP_KINDS = ['text_watermark', 'image_watermark', 'header', 'footer', 'page_number', 'bates'] as const;
export type StampKind = (typeof STAMP_KINDS)[number];
const EDGES = ['top_left', 'top_center', 'top_right', 'bottom_left', 'bottom_center', 'bottom_right'] as const;
const POSITIONS: Readonly<Record<StampKind, readonly string[]>> = {
  text_watermark: ['center', 'tiled', ...EDGES], image_watermark: ['center', 'tiled', ...EDGES],
  header: EDGES.slice(0, 3), footer: EDGES.slice(3), page_number: EDGES, bates: EDGES,
};
const KEYS: Readonly<Record<StampKind, readonly string[]>> = {
  text_watermark: ['kind', 'text', 'position', 'font_size_pt', 'opacity_percent', 'rotation_degrees', 'colour'],
  image_watermark: ['kind', 'image_data', 'position', 'width_percent', 'opacity_percent', 'rotation_degrees'],
  header: ['kind', 'text', 'position', 'font_size_pt', 'colour'], footer: ['kind', 'text', 'position', 'font_size_pt', 'colour'],
  page_number: ['kind', 'format', 'position', 'font_size_pt', 'colour'], bates: ['kind', 'prefix', 'start', 'digits', 'position', 'font_size_pt', 'colour'],
};
const DEFAULT_POSITION: Readonly<Record<StampKind, string>> = { text_watermark: 'center', image_watermark: 'center', header: 'top_center', footer: 'bottom_center', page_number: 'bottom_center', bates: 'bottom_right' };
const COLOUR = /^#[0-9a-fA-F]{6}$/;
const PREFIX = /^[A-Za-z0-9 _.-]{0,20}$/;
const TOKENS = /\{(page|total)\}/g;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

export interface Stamp {
  kind: StampKind; position: string; colour: string; fontSizePt: number; opacityPercent: number; rotationDegrees: number; widthPercent: number;
  text?: string; imageData?: string; format?: string; prefix?: string; start?: number; digits?: number;
}
export interface WatermarkRequest { stamps: Stamp[]; pages?: string[]; title?: string }
const isInt = (x: unknown, min: number, max: number): x is number => typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max;
const plain = (x: unknown, min: number, max: number): x is string => typeof x === 'string' && x.length >= min && x.length <= max && !/[\u0000-\u001f\u007f]/.test(x) && !/[{}]/.test(x.replace(TOKENS, ''));

function checkImage(v: unknown, at: string, p: FieldProblem[]): void {
  if (typeof v !== 'string' || !BASE64.test(v) || v.length % 4 !== 0) { p.push({ field: `${at}.image_data`, problem: 'must be the image as base64 text' }); return; }
  const bytes = Buffer.from(v, 'base64');
  if (bytes.length > MAX_IMAGE_BYTES) p.push({ field: `${at}.image_data`, problem: `is larger than ${MAX_IMAGE_BYTES / 1024} KB` });
  else if (!(bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) || bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])))) p.push({ field: `${at}.image_data`, problem: 'must be a PNG or JPEG image' });
}

function checkStamp(raw: unknown, i: number, p: FieldProblem[]): Stamp | undefined {
  const at = `stamps[${i}]`;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { p.push({ field: at, problem: 'must be an object' }); return undefined; }
  const s = raw as Record<string, unknown>;
  const kind = s.kind as StampKind;
  if (!STAMP_KINDS.includes(kind)) { p.push({ field: `${at}.kind`, problem: `must be one of ${STAMP_KINDS.join(', ')}` }); return undefined; }
  const before = p.length;
  const bad = (name: string, problem: string): void => { p.push({ field: `${at}.${name}`, problem }); };
  for (const k of Object.keys(s)) if (!KEYS[kind].includes(k)) bad(k, `is not used by ${kind}`);
  const position = s.position ?? DEFAULT_POSITION[kind];
  if (typeof position !== 'string' || !POSITIONS[kind].includes(position)) bad('position', `must be one of ${POSITIONS[kind].join(', ')}`);
  const num = (name: string, def: number, min: number, max: number): number => { const v = s[name] ?? def; if (!isInt(v, min, max)) { bad(name, `must be a whole number from ${min} to ${max}`); return def; } return v; };
  const colour = s.colour ?? '#808080';
  if (typeof colour !== 'string' || !COLOUR.test(colour)) bad('colour', 'must be a colour like #808080');
  const watermark = kind === 'text_watermark' || kind === 'image_watermark';
  const out: Stamp = { kind, position: position as string, colour: colour as string, fontSizePt: num('font_size_pt', kind === 'text_watermark' ? 48 : 10, 6, 200), opacityPercent: num('opacity_percent', watermark ? 30 : 100, 5, 100), rotationDegrees: num('rotation_degrees', kind === 'text_watermark' ? 45 : 0, -180, 180), widthPercent: num('width_percent', 40, 5, 100) };
  if (kind === 'text_watermark' || kind === 'header' || kind === 'footer') { if (!plain(s.text, 1, 200)) bad('text', 'is needed (1 to 200 characters; {page} and {total} may be used)'); else out.text = s.text; }
  if (kind === 'image_watermark') { checkImage(s.image_data, at, p); out.imageData = s.image_data as string; }
  if (kind === 'page_number') { const f = s.format ?? 'Page {page} of {total}'; if (!plain(f, 1, 100) || !/\{page\}/.test(f as string)) bad('format', 'must be 1 to 100 characters and contain {page}'); else out.format = f as string; }
  if (kind === 'bates') {
    const prefix = s.prefix ?? '';
    if (typeof prefix !== 'string' || !PREFIX.test(prefix)) bad('prefix', 'must be up to 20 letters, digits, spaces, dots, dashes or underscores'); else out.prefix = prefix;
    out.start = num('start', 1, 0, 999_999_999); out.digits = num('digits', 6, 1, 10);
  }
  return p.length > before ? undefined : out;
}

/** Checks the body: 1 to 10 stamps, the pages to stamp (all when left out) and an optional title of the new document. */
export function checkWatermark(input: unknown): WatermarkRequest {
  const body = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
  const p: FieldProblem[] = Object.keys(body).filter((k) => !['stamps', 'pages', 'title'].includes(k)).map((k) => ({ field: k, problem: 'is not a field of this operation' }));
  const raw = body.stamps;
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > MAX_STAMPS) return fail([...p, { field: 'stamps', problem: `must be a list of 1 to ${MAX_STAMPS} stamps` }]);
  const stamps = raw.map((r, i) => checkStamp(r, i, p));
  const pages = body.pages as string[] | undefined;
  if (pages !== undefined) {
    if (!Array.isArray(pages) || pages.length < 1 || pages.length > 100) p.push({ field: 'pages', problem: 'must be a list of 1 to 100 page ranges' });
    else pages.forEach((x, i) => { if (typeof x !== 'string' || !RANGE.test(x)) p.push({ field: `pages[${i}]`, problem: 'is not a page range (for example 3, 2-5 or 7-)' }); });
  }
  const title = body.title;
  if (title !== undefined && (typeof title !== 'string' || title.trim().length < 1 || title.length > 255 || /[\u0000-\u001f\u007f]/.test(title))) p.push({ field: 'title', problem: 'must be 1 to 255 characters' });
  if (p.length) fail(p);
  return { stamps: stamps as Stamp[], pages, title: title as string | undefined };
}

/** How many pages the stamps are put on: the ranges given (each checked against the document) or every page. */
export function pagesToStamp(pages: string[] | undefined, pageCount: number | undefined): number {
  if (pageCount === undefined) return fail([{ field: 'pages', problem: 'the page count of this document is not known, so stamps cannot be checked' }]);
  if (!pages) return pageCount;
  return new Set(resolveRanges(pages, pageCount, 'pages').flatMap((r) => Array.from({ length: r.to - r.from + 1 }, (_, k) => r.from + k))).size;
}

/** The stamps as they are kept with the request (the image is kept, because the worker needs it). */
export const stampsAsKept = (stamps: Stamp[]): Record<string, unknown>[] => stamps.map((s) => ({
  kind: s.kind, position: s.position, colour: s.colour, font_size_pt: s.fontSizePt, opacity_percent: s.opacityPercent, rotation_degrees: s.rotationDegrees, width_percent: s.widthPercent,
  ...(s.text !== undefined ? { text: s.text } : {}), ...(s.imageData !== undefined ? { image_data: s.imageData } : {}), ...(s.format !== undefined ? { format: s.format } : {}),
  ...(s.prefix !== undefined ? { prefix: s.prefix, start: s.start, digits: s.digits } : {}),
}));
