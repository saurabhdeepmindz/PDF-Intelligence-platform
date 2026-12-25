/**
 * @file    redaction.controller.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The controller of the redaction. In plain words: it checks the right of the caller and hands the request on; it holds no rules.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/controllers/redaction/redaction.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-002
 * @ac       AC-RDX-06, AC-RDX-07, AC-RDX-08, AC-RDX-09, AC-RDX-10, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-44, API-DOC-45, API-DOC-46
 * @subtask  ST-RDX01-002-BE-01
 */


import type { RedactionService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { PiiSensitiveDataDetectionDto as Dto } from '../../dtos/redaction/pii-sensitive-data-detection.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class RedactionController {
  constructor(private readonly guard: GuardPort, private readonly redaction: RedactionService) {}

  /** POST /api/v1/documents/{document_id}/redactions/{redaction_id}/items (API-DOC-44), right documents:update. Answers 201 with the proposal. */
  addRedactionItems(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 201, body: { data: Dto.toRedaction(await this.redaction.addItems(who, call.params, call.body)) } })); }

  /** PUT /api/v1/documents/{document_id}/redactions/{redaction_id}/decisions (API-DOC-45), right documents:update. */
  decideRedaction(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toRedaction(await this.redaction.decide(who, call.params, call.body)) } })); }

  /** POST /api/v1/documents/{document_id}/redactions/{redaction_id}/apply (API-DOC-46), right documents:update. Answers 200 with the proposal, closed, and the new version. */
  applyRedaction(call: ApiCall): Promise<ApiAnswer> { return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toRedaction(await this.redaction.apply(who, call.params)) } })); }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      return await act((await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'documents:update' })) as Session);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
