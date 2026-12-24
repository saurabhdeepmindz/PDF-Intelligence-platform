/**
 * @file    generation-routes.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The addresses of the generation, conversion and export routes. In plain words: which address and method reach which operation of the epic.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/apps/platform-api/src/http/generation-routes.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-01
 */


import type { ExportStructuredOutputController } from '../controllers/generation/export-structured-output.controller';
import type { ConvertToPdfController } from '../controllers/generation/convert-to-pdf.controller';
import type { TemplateBasedPdfGenerationController } from '../controllers/generation/template-based-pdf-generation.controller';

export type GenerationTarget = 'createDocumentExport' | 'getDocumentExportFile' | 'convertToPdf' | 'createTemplate' | 'listTemplates' | 'generateDocument';
export type GenerationCalls = Pick<ExportStructuredOutputController, 'createDocumentExport' | 'getDocumentExportFile'> & Pick<ConvertToPdfController, 'convertToPdf'> & Pick<TemplateBasedPdfGenerationController, 'createTemplate' | 'listTemplates' | 'generateDocument'>;
const ID = '([^/]+)';

export const GENERATION_ROUTES: ReadonlyArray<{ method: string; pattern: RegExp; target: GenerationTarget; param?: string; param2?: string; upload?: 'form' }> = [
  { method: 'POST', pattern: /^\/api\/v1\/documents\/convert$/, target: 'convertToPdf', upload: 'form' },
  { method: 'POST', pattern: /^\/api\/v1\/documents\/generate$/, target: 'generateDocument' },
  { method: 'POST', pattern: /^\/api\/v1\/document-templates$/, target: 'createTemplate' },
  { method: 'GET', pattern: /^\/api\/v1\/document-templates$/, target: 'listTemplates' },
  { method: 'POST', pattern: new RegExp(`^/api/v1/documents/${ID}/exports$`), target: 'createDocumentExport', param: 'document_id' },
  { method: 'GET', pattern: new RegExp(`^/api/v1/documents/${ID}/exports/${ID}/file$`), target: 'getDocumentExportFile', param: 'document_id', param2: 'export_id' },
];
