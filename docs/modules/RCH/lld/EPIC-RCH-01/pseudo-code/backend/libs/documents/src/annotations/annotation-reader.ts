/**
 * @file    annotation-reader.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Annotation reader. In plain words: reads the notes, highlights and comments that already stand in a PDF (the file is only read, never changed), with page, place, author, date, the text of the note, and the reply chain; links, form widgets and pop-up windows are not annotations of this kind, and the bytes of an attached file are never read.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/annotations/annotation-reader.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-007
 * @ac       AC-RCH-26, AC-RCH-27, AC-RCH-28, AC-RCH-29
 * @contract API-CNT-05
 * @subtask  ST-RCH01-007-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';
import { pageList, resolveRef } from '../extraction/page-tree';
import { decodeText, readObjects, refs, stringValue, value } from '../extraction/pdf-objects';
import { boxOf } from '../images/image-reader';
import { shallow } from '../forms/form-reader';

export type AnnotationCategory = 'comment' | 'markup' | 'drawing' | 'stamp' | 'attachment' | 'other';
export interface FileAnnotation {
  id: string; subtype: string; category: AnnotationCategory; page: number; bbox: BoundingBox | null; quads: BoundingBox[];
  contents: string | null; author: string | null; subject: string | null; modified: string | null; inReplyTo: string | null; hidden: boolean;
  /** always 'file': an annotation that stood in the file, kept apart from those made inside the platform */
  source: 'file';
}
export const MAX_ANNOTATIONS = 1000;
export const NO_ANNOTATIONS_NOTE = 'the document has no annotations or comments';
const SKIP = new Set(['Widget', 'Link', 'Popup', 'PrinterMark', 'TrapNet', 'Watermark', '3D', 'Screen', 'Movie', 'Sound', 'RichMedia']);
const MARKUP = new Set(['Highlight', 'Underline', 'StrikeOut', 'Squiggly', 'Caret']);
const DRAWING = new Set(['Square', 'Circle', 'Line', 'Ink', 'Polygon', 'PolyLine']);

const category = (s: string): AnnotationCategory => (s === 'Text' || s === 'FreeText' ? 'comment' : MARKUP.has(s) ? 'markup' : DRAWING.has(s) ? 'drawing' : s === 'Stamp' ? 'stamp' : s === 'FileAttachment' ? 'attachment' : 'other');
const text = (d: string, key: string): string | null => { const s = stringValue(d, key); const t = s === undefined ? '' : decodeText(s).trim(); return t === '' ? null : t; };
const numbers = (arr: string | undefined): number[] => (/\[([^\]]*)\]/.exec(arr ?? '')?.[1] ?? '').trim().split(/\s+/).filter(Boolean).map(Number);

/** A PDF date D:YYYYMMDDHHmmSS+hh'mm as 2026-12-14T10:30:00+05:30; a part that is missing is left out, not made up. */
export function pdfDate(raw: string | null): string | null {
  const m = raw ? /^D:(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?(\d{2})?(?:(Z)|([+-])(\d{2})'?(\d{2})?'?)?/.exec(raw.trim()) : null;
  if (!m) return null;
  const date = `${m[1]}-${m[2] ?? '01'}-${m[3] ?? '01'}`;
  if (m[4] === undefined) return date;
  return `${date}T${m[4]}:${m[5] ?? '00'}:${m[6] ?? '00'}${m[7] ? 'Z' : m[8] ? `${m[8]}${m[9]}:${m[10] ?? '00'}` : ''}`;
}

/** The annotations that stand in the file, page by page in the order of the page, each with its own id (a1, a2 ...). The file is only read. */
export function readAnnotations(bytes: Buffer): { annotations: FileAnnotation[]; truncated: boolean } {
  const objects = readObjects(bytes);
  const pages = pageList(objects, bytes.toString('latin1'));
  const out: FileAnnotation[] = [];
  const idOf = new Map<number, string>();
  const replies: Array<[FileAnnotation, number]> = [];
  let truncated = false;
  pages.forEach((p, i) => {
    const pb = numbers(resolveRef(objects, p.inherited.box));
    const page = { x0: pb[0] ?? 0, y1: pb[3] ?? 792 };
    const box = (r: number[]): BoundingBox | null => (r.length === 4 && r.every(Number.isFinite) ? boxOf([Math.abs(r[2] - r[0]), 0, 0, Math.abs(r[3] - r[1]), Math.min(r[0], r[2]), Math.min(r[1], r[3])], page) : null);
    for (const num of refs(resolveRef(objects, value(p.obj.dict, 'Annots')))) {
      const o = objects.get(num);
      const d = o ? shallow(o.dict) : '';
      const subtype = /^\/(\S+)/.exec(value(d, 'Subtype') ?? '')?.[1] ?? '';
      if (!o || !subtype || SKIP.has(subtype)) continue;
      if (out.length >= MAX_ANNOTATIONS) { truncated = true; return; }
      const q = numbers(value(d, 'QuadPoints'));
      const quads: BoundingBox[] = [];
      for (let k = 0; k + 7 < q.length; k += 8) {
        const xs = [q[k], q[k + 2], q[k + 4], q[k + 6]], ys = [q[k + 1], q[k + 3], q[k + 5], q[k + 7]];
        const b = box([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
        if (b) quads.push(b);
      }
      const a: FileAnnotation = {
        id: `a${out.length + 1}`, subtype, category: category(subtype), page: i + 1, bbox: box(numbers(value(d, 'Rect'))), quads,
        contents: text(d, 'Contents'), author: text(d, 'T'), subject: text(d, 'Subj'), modified: pdfDate(text(d, 'M')), inReplyTo: null,
        hidden: (Number(value(d, 'F') ?? 0) & 2) !== 0, source: 'file',
      };
      idOf.set(num, a.id);
      const irt = refs(value(d, 'IRT'))[0];
      if (irt !== undefined) replies.push([a, irt]);
      out.push(a);
    }
  });
  for (const [a, irt] of replies) a.inReplyTo = idOf.get(irt) ?? null;
  return { annotations: out, truncated };
}
