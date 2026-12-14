/**
 * @file    contract.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The contract of the pipeline and job records. In plain words: what the service may ask of the database and nothing more.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/predefined-pipelines/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-005
 * @ac       AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01, AC-SEC-PADM-13-02, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @subtask  ST-PIP01-005-BE-03
 */


import type { StepCode, StepSetting } from '../../pipeline-rules';

export interface PipelineTx { readonly kind: 'pipeline-tx' }
/** `scopeKey` is `platform` for a ready-made pipeline, otherwise the tenant identifier. */
export interface PipelineRecord { id: string; scopeKey: string; name: string; description: string; steps: StepSetting[]; predefined: boolean; version: number; copyOf?: string; updatedAt: Date }
export interface JobStepRecord { position: number; step: StepCode; state: string }
export interface JobRecord { id: string; tenantId: string; pipelineId: string; pipelineVersion: number; documentId: string; state: string; priority: string; runAfter?: Date; steps: JobStepRecord[]; createdAt: Date }
export interface PipelinePage { items: PipelineRecord[]; nextCursor?: string }
export interface JobsToCreate { tenantId: string; pipeline: PipelineRecord; documentIds: string[]; actorId: string; priority?: string; runAfter?: Date }

export interface PredefinedPipelinesRepository {
  inTransaction<T>(work: (tx: PipelineTx) => Promise<T>): Promise<T>;
  find(id: string, tx?: PipelineTx): Promise<PipelineRecord | undefined>;
  /** The ready-made pipelines and, when a tenant is named, that tenant's own, ready-made first. */
  list(o: { tenantId?: string; limit: number; cursor?: string }): Promise<PipelinePage>;
  /** One job and its steps for each document, in the transaction: all or none. */
  createJobs(tx: PipelineTx, input: JobsToCreate): Promise<JobRecord[]>;
}
