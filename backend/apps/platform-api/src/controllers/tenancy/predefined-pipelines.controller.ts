/**
 * @file    predefined-pipelines.controller.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The thin routes of pipelines. In plain words: checks the right, calls the service once and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/predefined-pipelines.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-005
 * @ac       AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01, AC-SEC-PADM-13-02, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @subtask  ST-PIP01-005-BE-01
 */


import type { Caller, PredefinedPipelinesService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { PredefinedPipelinesDto as Dto } from '../../dtos/tenancy/predefined-pipelines.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * PredefinedPipelinesController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-005; workflows W01; frd FR-135; contracts API-PIP-01, API-PIP-02, API-PIP-05
 * @story    US-PIP01-005
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @ac       AC-PIP-01, AC-SEC-PADM-13-01
 */
export class PredefinedPipelinesController {
  constructor(private readonly guard: GuardPort, private readonly service: PredefinedPipelinesService) {}

  /** GET /api/v1/pipelines (API-PIP-01), right pipelines:read. */
  listPipelines(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'pipelines:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listPipelines(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((p) => Dto.toResponse(p)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** GET /api/v1/pipelines/{pipeline_id} (API-PIP-02), right pipelines:read. */
  getPipeline(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'pipelines:read', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.getPipeline(who, call.params)) } }));
  }

  /** POST /api/v1/pipelines/{pipeline_id}/runs (API-PIP-05), right pipelines:run. Answers 202: the jobs are queued. */
  runPipeline(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'pipelines:run', async (who) => ({ status: 202, body: { data: Dto.toRunResponse(await this.service.runPipeline(who, call.params, call.body, call.idempotencyKey)) } }));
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
