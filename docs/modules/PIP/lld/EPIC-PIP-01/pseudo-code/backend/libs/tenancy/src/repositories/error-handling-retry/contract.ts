/**
 * @file    contract.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The contract of the retry records. In plain words: what the service may ask of the database to count tries, mark a step failed and start a failed job again.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/error-handling-retry/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-008
 * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-03
 * @subtask  ST-PIP01-008-BE-03
 */


import type { JobDetail } from '../asynchronous-job-processing';

export interface ErrorHandlingRetryRepository {
  find(id: string): Promise<JobDetail | undefined>;
  /** Puts a failed job back in the queue from its first step that is not done; steps done stay done. Undefined when the job is no longer failed. All or none. */
  resetForRerun(id: string): Promise<JobDetail | undefined>;
  /** Counts one more try of the step and keeps the error code. Returns the number of tries so far, or undefined when the step does not exist. */
  bumpAttempt(o: { jobId: string; position: number; errorCode: string }): Promise<number | undefined>;
  /** `retry`: the step waits in the queue for its next try. `failed`: the step and the job are finally failed, in one write. */
  settle(o: { jobId: string; position: number; outcome: 'retry' | 'failed' }): Promise<void>;
}
