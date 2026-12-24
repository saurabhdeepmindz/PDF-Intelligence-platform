/**
 * @file    convert-to-pdf.controller.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The controller of the conversion to PDF. In plain words: it checks the right to create documents, reads the multipart request and hands it on; it holds no rules.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/apps/platform-api/src/controllers/generation/convert-to-pdf.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-01
 */


import type { ConvertToPdfService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ConvertToPdfDto as Dto } from '../../dtos/generation/convert-to-pdf.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { MultipartPart } from '../../http/multipart';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class ConvertToPdfController {
  constructor(private readonly guard: GuardPort, private readonly service: ConvertToPdfService) {}

  /** POST /api/v1/documents/convert (API-DOC-27), right documents:create. The body is the parts of a multipart request. */
  convertToPdf(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'documents:create', async (who) => {
      const parts = call.body as MultipartPart[] | undefined;
      if (!Array.isArray(parts)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: '(body)', problem: 'must be multipart/form-data' }] });
      return { status: 202, body: { data: Dto.toAccepted(await this.service.convert(who, Dto.fromParts(parts), call.idempotencyKey)) } };
    });
  }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
