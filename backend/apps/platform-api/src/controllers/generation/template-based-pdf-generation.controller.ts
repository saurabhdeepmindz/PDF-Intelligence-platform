/**
 * @file    template-based-pdf-generation.controller.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The controller of the templates and of the generation of PDFs. In plain words: it checks the right of the caller and hands the request on; it holds no rules.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/apps/platform-api/src/controllers/generation/template-based-pdf-generation.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-01
 */


import type { DocumentTemplatesService, TemplateBasedPdfGenerationService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { TemplateBasedPdfGenerationDto as Dto } from '../../dtos/generation/template-based-pdf-generation.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class TemplateBasedPdfGenerationController {
  constructor(private readonly guard: GuardPort, private readonly templates: DocumentTemplatesService, private readonly generator: TemplateBasedPdfGenerationService) {}

  /** POST /api/v1/document-templates (API-DOC-39), right documents:create. Answers 201 with the template. */
  createTemplate(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:create', async (who) => ({ status: 201, body: { data: Dto.toTemplate(await this.templates.create(who, call.body)) } })); }

  /** GET /api/v1/document-templates (API-DOC-40), right documents:read. Answers 200 with the templates of the caller's tenant. */
  listTemplates(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: (await this.templates.list(who)).map(Dto.toTemplate) } })); }

  /** POST /api/v1/documents/generate (API-DOC-28), right documents:create. Answers 202 with the documents made. */
  generateDocument(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:create', async (who) => ({ status: 202, body: { data: Dto.toGenerated(await this.generator.generate(who, call.body, call.idempotencyKey)) } })); }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await act((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
