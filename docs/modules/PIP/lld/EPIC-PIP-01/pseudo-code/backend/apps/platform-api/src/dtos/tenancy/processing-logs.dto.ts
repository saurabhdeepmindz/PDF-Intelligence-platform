/**
 * @file    processing-logs.dto.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The shape of the log answer. In plain words: turns a log line into the fields of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/processing-logs.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-012
 * @ac       AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-04
 * @subtask  ST-PIP01-012-BE-04
 */


import type { LogEntryView } from '@pdf/tenancy';

/**
 * ProcessingLogsDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-JOB-04
 * @story    US-PIP01-012
 */
export class ProcessingLogsDto {
  static toResponse(l: LogEntryView): Record<string, unknown> {
    return {
      id: l.id, job_id: l.jobId, position: l.position ?? null, step: l.step ?? null, event: l.event, result: l.result, error_code: l.errorCode ?? null, reason: l.reason ?? null,
      attempt: l.attempt ?? null, started_at: l.startedAt?.toISOString() ?? null, finished_at: l.finishedAt?.toISOString() ?? null, created_at: l.createdAt.toISOString(),
    };
  }
}
