/**
 * @file    export-structured-output.controller.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The routes of the export of structured output. In plain words: checks the caller has the right to download documents, then hands the call to the service and shapes the answer; no rule lives here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/apps/platform-api/src/controllers/generation/export-structured-output.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-01
 */


import type { ExportStructuredOutputService } from '@pdf/documents';
import type { Session } from '../../guards/access.guard';
import { ExportStructuredOutputDto as Dto } from '../../dtos/generation/export-structured-output.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class ExportStructuredOutputController {
  constructor(private readonly guard: GuardPort, private readonly exporter: ExportStructuredOutputService) {}

  /** POST /api/v1/documents/{document_id}/exports (API-DOC-26), right documents:download. Answers 201 with the export. */
  createDocumentExport(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 201, body: { data: Dto.toExport(await this.exporter.createExport(who, call.params, call.body)) } })); }

  /** GET /api/v1/documents/{document_id}/exports/{export_id}/file (API-DOC-38), right documents:download. Answers 200 with the file. */
  getDocumentExportFile(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => { const f = await this.exporter.getExportFile(who, call.params); return { status: 200, body: {}, file: { contentType: f.contentType, name: f.name, bytes: f.bytes } }; });
  }

  private async run(call: ApiCall, work: (who: Session) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await work((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:download' })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
