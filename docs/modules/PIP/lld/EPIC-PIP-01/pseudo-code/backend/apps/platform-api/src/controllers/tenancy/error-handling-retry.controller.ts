/**
 * @file    error-handling-retry.controller.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The thin route of rerun. In plain words: checks the right, calls the service once and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/error-handling-retry.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-008
 * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-03
 * @subtask  ST-PIP01-008-BE-01
 */


import type { Caller, ErrorHandlingRetryService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ErrorHandlingRetryDto as Dto } from '../../dtos/tenancy/error-handling-retry.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * ErrorHandlingRetryController
 * Receives the call of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-008; workflows W19, W20; frd FR-138; contracts API-JOB-03
 * @story    US-PIP01-008
 * @contract API-JOB-03
 * @ac       AC-PIP-10, AC-SEC-PIP-01
 */
export class ErrorHandlingRetryController {
  constructor(private readonly guard: GuardPort, private readonly service: ErrorHandlingRetryService) {}

  /** POST /api/v1/jobs/{job_id}/rerun (API-JOB-03), right jobs:rerun. Answers 202: the job is queued again. */
  rerunJob(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 202, body: { data: Dto.toResponse(await this.service.rerunJob(who, call.params, call.idempotencyKey)) } }));
  }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'jobs:rerun' })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
