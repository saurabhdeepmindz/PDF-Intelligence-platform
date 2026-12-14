/**
 * @file    contract.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * The contract of the routing records. In plain words: what the service may ask of the database to find a pipeline, read its routing rules and save them safely.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/libs/tenancy/src/repositories/conditional-routing/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PIP01-011
 * @ac       AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-07, API-PIP-08
 * @subtask  ST-PIP01-011-BE-03
 */


import type { RouteRule } from '../../routing-rules';

export interface RouteTx { readonly kind: 'routing-tx' }
export interface RoutedPipeline { id: string; scopeKey: string; predefined: boolean }
export interface RouteRecord { pipelineId: string; rules: RouteRule[]; version: number; updatedAt: Date }

export interface ConditionalRoutingRepository {
  inTransaction<T>(work: (tx: RouteTx) => Promise<T>): Promise<T>;
  findPipeline(id: string): Promise<RoutedPipeline | undefined>;
  get(pipelineId: string, tx?: RouteTx): Promise<RouteRecord | undefined>;
  /** Saves the rules as the next version. `expectedVersion` is the version the caller read (0 when none was saved yet); another change in between gives undefined and nothing is written. */
  save(tx: RouteTx, o: { pipelineId: string; rules: RouteRule[]; expectedVersion: number; actorId: string }): Promise<RouteRecord | undefined>;
}
