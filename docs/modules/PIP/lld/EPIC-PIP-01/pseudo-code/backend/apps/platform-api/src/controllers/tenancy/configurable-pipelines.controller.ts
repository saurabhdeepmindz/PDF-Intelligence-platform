/**
 * @file    configurable-pipelines.controller.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The thin routes of configurable pipelines. In plain words: checks the right, calls the service once and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/configurable-pipelines.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-006
 * @ac       AC-PIP-04, AC-PIP-05, AC-PIP-06, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-04, API-PIP-03
 * @subtask  ST-PIP01-006-BE-01
 */


import type { Caller, ConfigurablePipelinesService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ConfigurablePipelinesDto as Dto } from '../../dtos/tenancy/configurable-pipelines.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * ConfigurablePipelinesController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-006; workflows W02; frd FR-136; contracts API-PIP-04, API-PIP-03
 * @story    US-PIP01-006
 * @contract API-PIP-04, API-PIP-03
 * @ac       AC-PIP-04, AC-SEC-PIP-01
 */
export class ConfigurablePipelinesController {
  constructor(private readonly guard: GuardPort, private readonly service: ConfigurablePipelinesService) {}

  /** PUT /api/v1/pipelines/{pipeline_id} (API-PIP-04), right pipelines:configure. */
  configurePipeline(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'pipelines:configure', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.configurePipeline(who, call.params, call.body, call.idempotencyKey)) } }));
  }

  /** POST /api/v1/pipelines/{pipeline_id}/copy (API-PIP-03), right pipelines:configure. Answers 201 with the copy. */
  copyPipeline(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'pipelines:configure', async (who) => ({ status: 201, body: { data: Dto.toResponse(await this.service.copyPipeline(who, call.params, call.body, call.idempotencyKey)) } }));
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
