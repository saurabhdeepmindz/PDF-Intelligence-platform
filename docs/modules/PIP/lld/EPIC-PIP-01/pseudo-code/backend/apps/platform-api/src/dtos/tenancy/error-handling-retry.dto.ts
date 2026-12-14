/**
 * @file    error-handling-retry.dto.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The shape of the rerun answer. In plain words: turns the result of a rerun into the fields of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/error-handling-retry.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-008
 * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-03
 * @subtask  ST-PIP01-008-BE-04
 */


import type { RerunView } from '@pdf/tenancy';

/**
 * ErrorHandlingRetryDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-JOB-03
 * @story    US-PIP01-008
 */
export class ErrorHandlingRetryDto {
  static toResponse(r: RerunView): Record<string, unknown> {
    return { job_id: r.jobId, state: r.state, status_path: `/api/v1/jobs/${r.jobId}`, resume_from_step: r.resumeFromStep ?? null };
  }
}
