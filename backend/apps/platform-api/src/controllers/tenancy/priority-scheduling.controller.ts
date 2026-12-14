/**
 * @file    priority-scheduling.controller.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The thin route of cancel. In plain words: checks the right, calls the service once and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/priority-scheduling.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-009
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-05
 * @subtask  ST-PIP01-009-BE-01
 */


import type { Caller, PrioritySchedulingService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { PrioritySchedulingDto as Dto } from '../../dtos/tenancy/priority-scheduling.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * PrioritySchedulingController
 * Receives the call of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-009; workflows W19, W20; frd FR-139; contracts API-JOB-05
 * @story    US-PIP01-009
 * @contract API-JOB-05
 * @ac       AC-SEC-PIP-01
 */
export class PrioritySchedulingController {
  constructor(private readonly guard: GuardPort, private readonly service: PrioritySchedulingService) {}

  /** POST /api/v1/jobs/{job_id}/cancel (API-JOB-05), right jobs:cancel. */
  cancelJob(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.cancelJob(who, call.params, call.idempotencyKey)) } }));
  }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'jobs:cancel' })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
