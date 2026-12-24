/**
 * @file    convert-to-pdf.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Turns a file into a PDF. In plain words: it tells the format by the content (not the name alone), takes out the text or the picture and writes a PDF; a format it does not know is refused with the formats it does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/convert/convert-to-pdf.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-02
 */


import { hasPart } from './office-zip';
import { docxText, pptxText, xlsxText } from './office-text';
import { htmlText } from './html-text';
import { jpegPicture, picturePdf, pngPicture, textPdf } from './pdf-writer';
import { ConvertProblem } from './text-model';

export const SOURCE_FORMATS = ['DOCX', 'XLSX', 'PPTX', 'HTML', 'PNG', 'JPEG'] as const;
export type SourceFormat = (typeof SOURCE_FORMATS)[number];
export interface Converted { format: SourceFormat; pdf: Buffer; pages: number }

const extOf = (name: string): string => (/\.([A-Za-z0-9]{1,8})$/.exec(name)?.[1] ?? '').toUpperCase();
const supported = (): string => `the formats that are supported are ${SOURCE_FORMATS.join(', ')}`;

/** The format of a file by its content; a ZIP is told apart by the part it holds, an HTML page by its extension. */
export function detect(name: string, bytes: Buffer): SourceFormat {
  const ext = extOf(name);
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'PNG';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'JPEG';
  if (bytes.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))) {
    if (hasPart(bytes, 'word/document.xml')) return 'DOCX';
    if (hasPart(bytes, 'xl/workbook.xml')) return 'XLSX';
    if (hasPart(bytes, 'ppt/presentation.xml')) return 'PPTX';
    throw new ConvertProblem(`is a ZIP file that is not a DOCX, XLSX or PPTX; ${supported()}`);
  }
  if (bytes.subarray(0, 5).toString('latin1') === '%PDF-') throw new ConvertProblem('is already a PDF; upload it as it is');
  if (bytes.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]))) throw new ConvertProblem(`is an old binary Office file (${ext || 'unknown'}); ${supported()}`);
  if ((ext === 'HTML' || ext === 'HTM') && !bytes.includes(0)) return 'HTML';
  throw new ConvertProblem(`has the format ${ext || 'unknown'}, which is not supported; ${supported()}`);
}

export function convertToPdf(name: string, bytes: Buffer): Converted {
  const format = detect(name, bytes);
  const made = format === 'PNG' ? picturePdf(pngPicture(bytes))
    : format === 'JPEG' ? picturePdf(jpegPicture(bytes))
    : textPdf(format === 'DOCX' ? docxText(bytes) : format === 'XLSX' ? xlsxText(bytes) : format === 'PPTX' ? pptxText(bytes) : htmlText(bytes.toString('utf8')));
  return { format, pdf: made.bytes, pages: made.pages };
}
