/**
 * @file    pdfa-rules.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The rules of PDF/A conversion. In plain words: the caller chooses the PDF/A level to produce (1b, 2b or 3b) and may name the result; nothing else is accepted.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/libs/documents/src/operations/pdfa-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OPS01-008
 * @ac       AC-OPS-29, AC-OPS-30, AC-OPS-31, AC-OPS-32, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-37
 * @subtask  ST-OPS01-008-BE-01
 */


import type { FieldProblem } from '@pdf/security';
import { fail } from './merge-split-rules';

export const PDFA_LEVELS = ['1b', '2b', '3b'] as const;
export type PdfaLevel = (typeof PDFA_LEVELS)[number];
export interface PdfaRequest { level: PdfaLevel; title?: string }
const HIDDEN = /[\u0000-\u001f\u007f]/;

/** Checks the body: the level is the caller's choice and is always needed. */
export function checkPdfa(input: unknown): PdfaRequest {
  const b = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
  const p: FieldProblem[] = Object.keys(b).filter((k) => !['level', 'title'].includes(k)).map((k) => ({ field: k, problem: 'is not a field of this operation' }));
  if (!(PDFA_LEVELS as readonly unknown[]).includes(b.level)) p.push({ field: 'level', problem: `must be one of ${PDFA_LEVELS.join(', ')}` });
  let title: string | undefined;
  if (b.title !== undefined) {
    title = typeof b.title === 'string' ? b.title.trim() : '';
    if (!title || title.length > 200 || HIDDEN.test(title)) { p.push({ field: 'title', problem: 'must be 1 to 200 characters without control characters' }); title = undefined; }
  }
  if (p.length) fail(p);
  return { level: b.level as PdfaLevel, ...(title ? { title } : {}) };
}
