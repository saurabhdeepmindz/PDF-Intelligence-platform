/**
 * @file    contract.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The contract of the tenant pipelines. In plain words: what the service may ask of the database to make and change a tenant pipeline, and nothing more.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/configurable-pipelines/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-006
 * @ac       AC-PIP-04, AC-PIP-05, AC-PIP-06, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-04, API-PIP-03
 * @subtask  ST-PIP01-006-BE-03
 */


import type { StepSetting } from '../../pipeline-rules';
import type { PipelineRecord } from '../predefined-pipelines';

export interface ConfigurableTx { readonly kind: 'configurable-tx' }
export interface PipelineToCreate { tenantId: string; name: string; description: string; steps: StepSetting[]; copyOf?: string; actorId: string }
export interface PipelineChange { name?: string; description?: string; steps?: StepSetting[]; version: number; actorId: string }

export interface ConfigurablePipelinesRepository {
  inTransaction<T>(work: (tx: ConfigurableTx) => Promise<T>): Promise<T>;
  find(id: string, tx?: ConfigurableTx): Promise<PipelineRecord | undefined>;
  /** Is the name used by another pipeline of the owner (capital letters do not matter)? */
  nameTaken(scopeKey: string, name: string, exceptId?: string, tx?: ConfigurableTx): Promise<boolean>;
  countOwn(scopeKey: string, tx?: ConfigurableTx): Promise<number>;
  create(tx: ConfigurableTx, input: PipelineToCreate): Promise<PipelineRecord>;
  /** Change a tenant pipeline that is still at `expectedVersion`; `undefined` when it has moved on or is ready-made. */
  update(tx: ConfigurableTx, id: string, expectedVersion: number, change: PipelineChange): Promise<PipelineRecord | undefined>;
}
