/**
 * @file    processing-profile-selection.controller.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The route of the profile list. In plain words: check the right, ask the service and answer 200.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/controllers/documents/processing-profile-selection.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-007
 * @ac       AC-ING-29, AC-ING-30, AC-ING-31, AC-ING-32, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-PIP-06
 * @subtask  ST-ING01-007-BE-01
 */


import type { ProcessingProfileSelectionService } from '@pdf/documents';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ProcessingProfileSelectionDto as Dto } from '../../dtos/documents/processing-profile-selection.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

export class ProcessingProfileSelectionController {
  constructor(private readonly guard: GuardPort, private readonly service: ProcessingProfileSelectionService) {}

  /** GET /api/v1/pipelines/profiles (API-PIP-06), right pipelines:read. */
  listProcessingProfiles(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => {
      const items = await this.service.listProcessingProfiles(who);
      return { status: 200, body: { data: items.map((p) => Dto.toResponse(p)), meta: { next_cursor: null } } };
    });
  }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'pipelines:read' })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
