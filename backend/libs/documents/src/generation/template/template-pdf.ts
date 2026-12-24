/**
 * @file    template-pdf.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The PDF of a filled template. In plain words: the kind of the template gives the heading (a letter has none, a certificate and a report carry the name of the template) and the filled text follows, written with the PDF writer of the platform.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/template/template-pdf.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-02
 */


import { textPdf } from '../convert/pdf-writer';
import { fill } from './template-model';
import type { TemplateKind } from './template-model';

/** The lines above the text: none for a letter; the name in capitals for a certificate; the name underlined for a report. */
export function heading(kind: TemplateKind, name: string): string[] {
  const rule = (c: string): string => c.repeat(Math.min(Math.max(name.length, 3), 60));
  if (kind === 'certificate') return [name.toUpperCase(), rule('='), ''];
  if (kind === 'report') return [name, rule('-'), ''];
  return [];
}

/** The PDF of one filled template; throws ConvertProblem when it would need more than the page limit. */
export function templatePdf(kind: TemplateKind, name: string, body: string, values: Record<string, string>): { bytes: Buffer; pages: number } {
  return textPdf([[...heading(kind, name), ...fill(body, values).split(/\r?\n/)]]);
}
