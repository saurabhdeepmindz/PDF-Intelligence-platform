/**
 * @file    export-request.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Reads the body of an export request. In plain words: the caller names the format wanted (JSON, Markdown, HTML, plain text or DOCX) and nothing else may be sent.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/generation/export-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-02
 */


import { ASSEMBLY_FORMATS } from './assembly-policy';

export const EXPORT_FORMATS = ['json', 'markdown', 'html', 'text', 'docx', 'pdf', 'xlsx', 'pptx'] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];
export interface Problem { field: string; problem: string }

/** The format of an export request and whether a clean document is to be re-assembled (only pdf or docx), or the problems found; any other field is a problem. */
export function exportRequest(input: unknown): { format: ExportFormat; assemble: boolean } | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return [{ field: '(body)', problem: 'must be an object with the field format' }];
  const body = input as Record<string, unknown>;
  const problems: Problem[] = Object.keys(body).filter((k) => k !== 'format' && k !== 'assemble').map((field) => ({ field, problem: 'is not a field of this request' }));
  const f = body.format;
  if (typeof f !== 'string' || !(EXPORT_FORMATS as readonly string[]).includes(f)) problems.push({ field: 'format', problem: `must be one of ${EXPORT_FORMATS.join(', ')}` });
  const a = body.assemble;
  if (a !== undefined && typeof a !== 'boolean') problems.push({ field: 'assemble', problem: 'must be true or false' });
  else if (a === true && !(ASSEMBLY_FORMATS as readonly string[]).includes(f as string) && problems.length === 0) problems.push({ field: 'format', problem: `must be ${ASSEMBLY_FORMATS.join(' or ')} when assemble is true` });
  return problems.length ? problems : { format: f as ExportFormat, assemble: a === true };
}
