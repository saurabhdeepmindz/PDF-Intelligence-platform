/**
 * @file    asynchronous-job-processing.dto.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The shape of the job answers. In plain words: turns a job into the fields of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/asynchronous-job-processing.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-007
 * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01, AC-SEC-PADM-14-02, AC-SEC-PADM-14-03, AC-SEC-TADM-14-01, AC-SEC-TADM-14-02, AC-SEC-TADM-14-03
 * @contract API-JOB-01, API-JOB-02
 * @subtask  ST-PIP01-007-BE-04
 */


import type { JobView } from '@pdf/tenancy';

/**
 * AsynchronousJobProcessingDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-JOB-01, API-JOB-02
 * @story    US-PIP01-007
 */
export class AsynchronousJobProcessingDto {
  static toResponse(j: JobView): Record<string, unknown> {
    return {
      id: j.id, tenant_id: j.tenantId, pipeline_id: j.pipelineId, pipeline_name: j.pipelineName, pipeline_version: j.pipelineVersion, document_id: j.documentId, state: j.state, priority: j.priority, run_after: j.runAfter?.toISOString() ?? null,
      progress: j.progress, retries_used: j.retriesUsed, resume_from_step: j.resumeFromStep ?? null,
      steps: j.steps.map((s) => ({ position: s.position, step: s.step, state: s.state, attempts: s.attempts, error_code: s.errorCode ?? null, started_at: s.startedAt?.toISOString() ?? null, finished_at: s.finishedAt?.toISOString() ?? null, time_limit_seconds: s.timeLimitSeconds })),
      created_at: j.createdAt.toISOString(), started_at: j.startedAt?.toISOString() ?? null, finished_at: j.finishedAt?.toISOString() ?? null,
    };
  }
}
