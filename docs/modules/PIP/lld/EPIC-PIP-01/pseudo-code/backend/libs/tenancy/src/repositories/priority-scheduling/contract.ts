/**
 * @file    contract.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The contract of the scheduling records. In plain words: what the service may ask of the database to read waiting jobs and cancel a job.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/priority-scheduling/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-009
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-05
 * @subtask  ST-PIP01-009-BE-03
 */


import type { JobDetail } from '../asynchronous-job-processing';

export interface PrioritySchedulingRepository {
  find(id: string): Promise<JobDetail | undefined>;
  /** Cancels a job that is queued or running, with its steps that are not done, in one write. Undefined when the job is no longer cancellable. */
  cancel(id: string): Promise<JobDetail | undefined>;
  /** The oldest queued jobs of all tenants that may start at `now` (a scheduled job waits for its time). */
  ready(now: Date, max: number): Promise<JobDetail[]>;
}
