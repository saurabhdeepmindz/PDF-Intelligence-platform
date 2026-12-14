/**
 * @file    priority-scheduling.dto.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The shape of the cancel answer. In plain words: turns the result of a cancel into the fields of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/priority-scheduling.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-009
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-05
 * @subtask  ST-PIP01-009-BE-04
 */


import type { CancelView } from '@pdf/tenancy';

/**
 * PrioritySchedulingDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-JOB-05
 * @story    US-PIP01-009
 */
export class PrioritySchedulingDto {
  static toResponse(r: CancelView): Record<string, unknown> {
    return { job_id: r.jobId, state: r.state, status_path: `/api/v1/jobs/${r.jobId}` };
  }
}
