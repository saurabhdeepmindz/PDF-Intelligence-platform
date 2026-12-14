/**
 * @file    asynchronous-job-processing.controller.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The thin routes of jobs. In plain words: checks the right, calls the service once and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/asynchronous-job-processing.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-007
 * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01, AC-SEC-PADM-14-02, AC-SEC-PADM-14-03, AC-SEC-TADM-14-01, AC-SEC-TADM-14-02, AC-SEC-TADM-14-03
 * @contract API-JOB-01, API-JOB-02
 * @subtask  ST-PIP01-007-BE-01
 */


import type { AsynchronousJobProcessingService, Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { AsynchronousJobProcessingDto as Dto } from '../../dtos/tenancy/asynchronous-job-processing.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * AsynchronousJobProcessingController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-007; workflows W01; frd FR-137; contracts API-JOB-01, API-JOB-02
 * @story    US-PIP01-007
 * @contract API-JOB-01, API-JOB-02
 * @ac       AC-PIP-07, AC-SEC-PADM-14-01, AC-SEC-TADM-14-01
 */
export class AsynchronousJobProcessingController {
  constructor(private readonly guard: GuardPort, private readonly service: AsynchronousJobProcessingService) {}

  /** GET /api/v1/jobs (API-JOB-01), right jobs:read. */
  listJobs(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listJobs(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((j) => Dto.toResponse(j)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** GET /api/v1/jobs/{job_id} (API-JOB-02), right jobs:read. */
  getJob(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.getJob(who, call.params)) } }));
  }

  private async run(call: ApiCall, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'jobs:read' })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
