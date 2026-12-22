/**
 * @file    image-extraction.service.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * The pictures of one document. In plain words: reads the caller's own document, lists its pictures with their page, place, size and caption and a small preview, and gives one picture in its original quality (a JPEG as the very file, a plain picture as a lossless PNG) when asked for it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/services/image-extraction.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-002, US-RCH01-005, US-RCH01-006
 * @ac       AC-RCH-06, AC-RCH-07, AC-RCH-08, AC-RCH-09, AC-RCH-18, AC-RCH-19, AC-RCH-20, AC-RCH-21, AC-RCH-22, AC-RCH-23, AC-RCH-24, AC-RCH-25
 * @contract API-CNT-04
 * @subtask  ST-RCH01-002-BE-01
 */


import type { FieldRule } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { refusing } from './content-refusal';
import type { DocumentStoragePort } from '../document-ports';
import { MAX_IMAGES, readImages } from '../images/image-reader';
import type { PageImage } from '../images/image-reader';
import { encodePng, shrink } from '../images/png';
import type { BoundingBox } from '../extraction/content-model';
import type { LaidBlock } from '../extraction/layout-analysis.policy';
import type { CodeItem } from '../barcodes/barcode-finder';
import type { BarcodeReadingService } from './barcode-reading.service';
import type { ChartEntry, ChartUnderstandingService } from './chart-understanding.service';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { parsePages } from '../structuring/regeneration';
import type { LayoutAnalysisService } from './layout-analysis.service';

export const IMAGE_QUERY: Readonly<Record<string, FieldRule>> = {
  image_id: { type: 'string', min: 2, max: 5, pattern: /^i[1-9]\d{0,3}$/, optional: true },
  variant: { type: 'string', min: 1, max: 8, pattern: /^(original|preview)$/, optional: true },
  pages: { type: 'string', min: 1, max: 12, optional: true },
  previews: { type: 'string', min: 1, max: 5, pattern: /^(true|false)$/, optional: true },
  charts: { type: 'string', min: 1, max: 5, pattern: /^(true|false)$/, optional: true },
  flag_below: { type: 'string', min: 1, max: 3, pattern: /^(100|[1-9]?\d)$/, optional: true },
  barcodes: { type: 'string', min: 1, max: 5, pattern: /^(true|false)$/, optional: true },
};
export const PREVIEW_SIDE = 96;
const SMALL_JPEG = 16 * 1024;     // a JPEG this small is its own preview
const NEAR = 60;                  // points between a picture and its caption

export interface Piece { mediaType: string; encoding: 'base64'; width: number | null; height: number | null; sizeBytes: number; content: string; shrunk: boolean }
export interface ImageEntry {
  id: string; page: number; bbox: BoundingBox | null; width: number; height: number; colorSpace: string; bitsPerComponent: number; filter: string; kind: 'figure' | 'image';
  caption: { text: string; blockId: string } | null; format: string | null; sizeBytes: number | null; sha256: string | null; needsReview: boolean; reason: string | null;
  preview: Piece | null; previewReason: string | null;
}
export interface ImageFile { imageId: string; variant: 'original' | 'preview'; fileName: string; piece: Piece }
export interface ImageAnswer { documentId: string; version: number; images: ImageEntry[]; note: string | null; truncated: boolean; file: ImageFile | null; charts: ChartEntry[]; chartNote: string | null; chartsTruncated: boolean; barcodes: CodeItem[]; barcodeNote: string | null; barcodesTruncated: boolean }
const EXT: Record<string, string> = { jpeg: 'jpg', png: 'png', jp2: 'jp2' };

const piece = (mediaType: string, bytes: Buffer, w: number | null, h: number | null, shrunk: boolean): Piece => ({ mediaType, encoding: 'base64', width: w, height: h, sizeBytes: bytes.length, content: bytes.toString('base64'), shrunk });

/** The caption block nearest to a picture on its page: just under it first, then just over it; each caption is used once. */
function captionFor(img: PageImage, captions: LaidBlock[], used: Set<string>): LaidBlock | null {
  if (!img.bbox) return null;
  const b = img.bbox, bottom = b.y + b.height;
  const free = captions.filter((c) => !used.has(c.id));
  const below = free.filter((c) => c.bbox.y >= bottom - 2 && c.bbox.y - bottom <= NEAR).sort((x, y) => x.bbox.y - y.bbox.y)[0];
  const above = free.filter((c) => c.bbox.y + c.bbox.height <= b.y + 2 && b.y - (c.bbox.y + c.bbox.height) <= NEAR).sort((x, y) => y.bbox.y - x.bbox.y)[0];
  const found = below ?? above ?? null;
  if (found) used.add(found.id);
  return found;
}

function previewOf(i: PageImage): [Piece | null, string | null] {
  if (i.raw) { const s = shrink(i.raw, PREVIEW_SIDE); return [piece('image/png', encodePng(s.width, s.height, s.channels, s.pixels), s.width, s.height, s !== i.raw), null]; }
  if (i.original?.format === 'jpeg' && i.original.bytes.length <= SMALL_JPEG) return [piece('image/jpeg', i.original.bytes, i.width, i.height, false), null];
  return [null, i.original ? 'this kind of picture cannot be made smaller here' : i.problem];
}

/**
 * ImageExtractionService
 * Holds the business rules of the story.
 * In plain words: finds the pictures of a document and gives them.
 *
 * @rtm      epic EPIC-RCH-01; stories US-RCH01-002; contracts API-CNT-04
 * @story    US-RCH01-002
 * @contract API-CNT-04
 * @ac       AC-RCH-06, AC-RCH-07, AC-RCH-08, AC-RCH-09
 */
export class ImageExtractionService {
  constructor(
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly documents: Pick<SingleFileUploadRepository, 'find'>,
    private readonly storage: Pick<DocumentStoragePort, 'read'>,
    private readonly charts: Pick<ChartUnderstandingService, 'read'>,
    private readonly codes: Pick<BarcodeReadingService, 'read'>,
    private readonly audit?: Pick<AuditPort, 'write'>,
  ) {}

  /** @contract API-CNT-04 @ac AC-RCH-06, AC-RCH-07, AC-RCH-08, AC-RCH-09 */
  async getContentImages(caller: Caller, params: unknown, query: unknown): Promise<ImageAnswer> {
    const q = (query ?? {}) as { image_id?: string; variant?: string; pages?: string; previews?: string; charts?: string; flag_below?: string; barcodes?: string };
    const l = await this.layout.getContentLayout(caller, params, q, IMAGE_QUERY);   // access, tenant, validation and a readable file are checked here
    return refusing(this.audit, caller, async () => {
      if (q.variant && !q.image_id) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'variant', problem: 'give image_id to say which picture' }] });
      const range = q.pages === undefined ? null : parsePages(q.pages, l.pageCount);
      if (typeof range === 'string') throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'pages', problem: range }] });
      const doc = await this.documents.find(caller.tenantId, l.documentId);
      if (!doc) throw new Error('NOT_FOUND');
      const bytes = await this.storage.read(caller.tenantId, doc.repairedStorageKey ?? doc.storageKey);
      const read = readImages(bytes);
      const used = new Set<string>();
      const all = read.images.map((i): [PageImage, LaidBlock | null] => [i, captionFor(i, l.pages.find((p) => p.page === i.page)?.blocks.filter((b) => b.type === 'caption') ?? [], used)]);
      const inRange = range ? all.filter(([i]) => i.page >= range[0] && i.page <= range[1]) : all;
      const chosen = q.image_id ? inRange.filter(([i]) => `i${i.index}` === q.image_id) : inRange;
      if (q.image_id && chosen.length === 0) throw new Error('NOT_FOUND');
      const withPreview = q.previews !== 'false' && !q.variant;
      const images = chosen.map(([i, c]) => entry(i, c, withPreview));
      const file = q.variant ? this.fileOf(chosen[0][0], q.variant as 'original' | 'preview') : null;
      const wantCodes = q.barcodes === 'true' && !q.variant;
      const bc = wantCodes ? this.codes.read(bytes, read.images, range) : null;
      const wantCharts = q.charts === 'true' && !q.variant;
      const c = wantCharts ? await this.charts.read(l.pages, all.map(([i, b]) => ({ id: `i${i.index}`, page: i.page, bbox: i.bbox, caption: b ? { text: b.text, blockId: b.id } : null })), range, q.flag_below === undefined ? undefined : Number(q.flag_below) / 100) : null;
      return { barcodes: bc?.codes ?? [], barcodeNote: bc?.note ?? null, barcodesTruncated: bc?.truncated ?? false, charts: c?.charts ?? [], chartNote: c?.note ?? null, chartsTruncated: c?.truncated ?? false, documentId: l.documentId, version: l.version, images, truncated: read.truncated, file, note: read.images.length === 0 ? 'no picture was found in the document' : images.length === 0 ? 'no picture was found on these pages' : read.truncated ? `only the first ${MAX_IMAGES} pictures are listed` : null };
    });
  }

  private fileOf(i: PageImage, variant: 'original' | 'preview'): ImageFile {
    const id = `i${i.index}`;
    if (variant === 'original') {
      if (!i.original) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'variant', problem: i.problem ?? 'the picture cannot be opened' }] });
      return { imageId: id, variant, fileName: `image-${id}.${EXT[i.original.format]}`, piece: piece(i.original.mediaType, i.original.bytes, i.width, i.height, false) };
    }
    const [p, why] = previewOf(i);
    if (!p) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'variant', problem: why ?? 'there is no preview' }] });
    return { imageId: id, variant, fileName: `preview-${id}.${p.mediaType === 'image/png' ? 'png' : 'jpg'}`, piece: p };
  }
}

function entry(i: PageImage, c: LaidBlock | null, withPreview: boolean): ImageEntry {
  const [preview, previewReason] = withPreview ? previewOf(i) : [null, null];
  const reason = i.problem ?? (i.bbox ? null : 'the place of the picture on the page could not be worked out');
  return {
    id: `i${i.index}`, page: i.page, bbox: i.bbox, width: i.width, height: i.height, colorSpace: i.colorSpace, bitsPerComponent: i.bits, filter: i.filter, kind: c ? 'figure' : 'image',
    caption: c ? { text: c.text, blockId: c.id } : null, format: i.original?.format ?? null, sizeBytes: i.original?.bytes.length ?? null, sha256: i.original?.sha256 ?? null,
    needsReview: reason !== null, reason, preview, previewReason,
  };
}
