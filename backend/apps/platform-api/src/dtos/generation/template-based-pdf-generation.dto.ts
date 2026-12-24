/**
 * @file    template-based-pdf-generation.dto.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The shapes of the templates and of the generation. In plain words: a template as the caller sees it (with its blanks) and the answer of a generation (one entry per document made, like an upload).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/apps/platform-api/src/dtos/generation/template-based-pdf-generation.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-04
 */


import type { GenerateAnswer, TemplateRow } from '@pdf/documents';
import { SingleFileUploadDto } from '../documents/single-file-upload.dto';

export const TemplateBasedPdfGenerationDto = {
  /** One template. */
  toTemplate(r: TemplateRow): Record<string, unknown> {
    return { id: r.id, name: r.name, kind: r.kind, description: r.description ?? null, body: r.body, placeholders: r.placeholders, created_by: r.createdBy, created_at: r.createdAt.toISOString() };
  },

  /** The documents made, in the order of the rows; each entry is the answer of an upload. */
  toGenerated(a: GenerateAnswer): Record<string, unknown> {
    return { template_id: a.template.id, count: a.results.length, documents: a.results.map((r) => SingleFileUploadDto.toAccepted(r)) };
  },
};
