/**
 * @file    processing-logs.controller.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The thin route of the processing log. In plain words: checks the right, calls the service once and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/processing-logs.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-012
 * @ac       AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-04
 * @subtask  ST-PIP01-012-BE-01
 */


import type { Caller, ProcessingLogsService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ProcessingLogsDto as Dto } from '../../dtos/tenancy/processing-logs.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * ProcessingLogsController
 * Receives the call of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-012; workflows W08; frd FR-142; contracts API-JOB-04
 * @story    US-PIP01-012
 * @contract API-JOB-04
 * @ac       AC-PIP-24, AC-SEC-PIP-01
 */
export class ProcessingLogsController {
  constructor(private readonly guard: GuardPort, private readonly service: ProcessingLogsService) {}

  /** GET /api/v1/jobs/{job_id}/logs (API-JOB-04), right jobs:read. */
  listJobLogs(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listLogs(who, call.params, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((l) => Dto.toResponse(l)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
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
