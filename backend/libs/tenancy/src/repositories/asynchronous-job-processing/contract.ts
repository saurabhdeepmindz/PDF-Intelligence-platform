/**
 * @file    contract.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The contract of the job records. In plain words: what the service may ask of the database to read jobs and nothing more.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/asynchronous-job-processing/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-007
 * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01, AC-SEC-PADM-14-02, AC-SEC-PADM-14-03, AC-SEC-TADM-14-01, AC-SEC-TADM-14-02, AC-SEC-TADM-14-03
 * @contract API-JOB-01, API-JOB-02
 * @subtask  ST-PIP01-007-BE-03
 */


export interface JobStepDetail { position: number; step: string; state: string; attempts: number; errorCode?: string; startedAt?: Date; finishedAt?: Date }
export interface JobDetail {
  id: string; tenantId: string; pipelineId: string; pipelineName: string; pipelineVersion: number; documentId: string; state: string; priority: string; runAfter?: Date;
  steps: JobStepDetail[]; createdAt: Date; startedAt?: Date; finishedAt?: Date;
}
export interface JobFilter { tenantId?: string; state?: string; pipelineId?: string; documentId?: string }
export interface JobPage { items: JobDetail[]; nextCursor?: string }

export interface AsynchronousJobProcessingRepository {
  /** Newest first. `tenantId` limits the list to one tenant; without it every tenant is read (platform administrator only). */
  list(o: { filter: JobFilter; limit: number; cursor?: string }): Promise<JobPage>;
  find(id: string): Promise<JobDetail | undefined>;
}
