/**
 * @file    conditional-routing.controller.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The thin routes of routing rules. In plain words: checks the right, calls the service once and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/conditional-routing.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-011
 * @ac       AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-07, API-PIP-08
 * @subtask  ST-PIP01-011-BE-01
 */


import type { Caller, ConditionalRoutingService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ConditionalRoutingDto as Dto } from '../../dtos/tenancy/conditional-routing.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * ConditionalRoutingController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-011; workflows W02, W07; frd FR-141; contracts API-PIP-07, API-PIP-08
 * @story    US-PIP01-011
 * @contract API-PIP-07, API-PIP-08
 * @ac       AC-PIP-21, AC-SEC-PIP-01
 */
export class ConditionalRoutingController {
  constructor(private readonly guard: GuardPort, private readonly service: ConditionalRoutingService) {}

  /** GET /api/v1/pipelines/{pipeline_id}/routing-rules (API-PIP-07), right pipelines:read. */
  getRoutingRules(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'pipelines:read', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.getRules(who, call.params)) } }));
  }

  /** PUT /api/v1/pipelines/{pipeline_id}/routing-rules (API-PIP-08), right pipelines:configure. */
  setRoutingRules(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'pipelines:configure', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.setRules(who, call.params, call.body, call.idempotencyKey)) } }));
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
