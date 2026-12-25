/**
 * @file    pii-sensitive-data-detection.controller.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The controller of the detection of sensitive data. In plain words: it checks the right of the caller and hands the request on; it holds no rules.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/controllers/redaction/pii-sensitive-data-detection.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-01
 */


import type { PiiSensitiveDataDetectionService, RedactionTypesService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { PiiSensitiveDataDetectionDto as Dto } from '../../dtos/redaction/pii-sensitive-data-detection.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class PiiSensitiveDataDetectionController {
  constructor(private readonly guard: GuardPort, private readonly detection: PiiSensitiveDataDetectionService, private readonly types: RedactionTypesService) {}

  /** POST /api/v1/documents/{document_id}/redactions (API-DOC-29), right documents:update. Answers 202 with the proposal and its finds. */
  createRedaction(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:update', async (who) => ({ status: 202, body: { data: Dto.toRedaction(await this.detection.create(who, call.params, call.body)) } })); }

  /** GET /api/v1/documents/{document_id}/redactions/{redaction_id} (API-DOC-41), right documents:read. */
  getRedaction(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: Dto.toRedaction(await this.detection.read(who, call.params)) } })); }

  /** POST /api/v1/redaction-types (API-DOC-42), right documents:create. Answers 201 with the type. */
  createRedactionType(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:create', async (who) => ({ status: 201, body: { data: Dto.toType(await this.types.create(who, call.body)) } })); }

  /** GET /api/v1/redaction-types (API-DOC-43), right documents:read. */
  listRedactionTypes(call: ApiCall): Promise<ApiAnswer> { return this.run(call, 'documents:read', async (who) => ({ status: 200, body: { data: (await this.types.list(who)).map(Dto.toType) } })); }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await act((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
