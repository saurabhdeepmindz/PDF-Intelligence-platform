/**
 * @file    contract.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The contract of the golden set records. In plain words: what the service may ask of the database and nothing more.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/evaluation-quality-benchmarks/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-011
 * @ac       AC-AIG-17, AC-AIG-18, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @subtask  ST-AIG01-011-BE-03
 */


import type { GoldenItem, ItemResult } from '../../evaluation-rules';

export interface EvalTx { readonly kind: 'eval-tx' }
export interface LastRun { runId: string; accuracyPermille: number; worseCount: number; completedAt: string }
export interface GoldenSetRecord { id: string; scopeKey: string; tenantId?: string; name: string; documentType: string; items: GoldenItem[]; lastRun?: LastRun; createdAt: Date }
export interface GoldenSetToCreate { scopeKey: string; tenantId?: string; name: string; documentType: string; items: GoldenItem[]; actorId: string }
export type RunState = 'queued' | 'completed' | 'failed';
export interface RunRecord {
  id: string; goldenSetId: string; scopeKey: string; promptId?: string; providerId?: string; model?: string; state: RunState;
  accuracyPermille?: number; worseCount?: number; results?: ItemResult[]; comparedTo?: string; requestedBy: string; createdAt: Date; completedAt?: Date;
}
export interface RunToCreate { goldenSetId: string; scopeKey: string; promptId?: string; providerId?: string; model?: string; requestedBy: string }
export interface RunOutcome { accuracyPermille: number; worseCount: number; results: ItemResult[]; comparedTo?: string; completedAt: Date }
export interface GoldenSetPage { items: GoldenSetRecord[]; nextCursor?: string }

export interface EvaluationQualityBenchmarksRepository {
  inTransaction<T>(work: (tx: EvalTx) => Promise<T>): Promise<T>;
  findSet(id: string, tx?: EvalTx): Promise<GoldenSetRecord | undefined>;
  nameTaken(scopeKey: string, name: string, tx?: EvalTx): Promise<boolean>;
  countSets(scopeKey: string, tx?: EvalTx): Promise<number>;
  listSets(options: { scopeKey: string; limit: number; cursor?: string }): Promise<GoldenSetPage>;
  createSet(tx: EvalTx, input: GoldenSetToCreate): Promise<GoldenSetRecord>;
  findRun(id: string, tx?: EvalTx): Promise<RunRecord | undefined>;
  /** A run of this set that is still waiting for its answers. */
  openRun(goldenSetId: string, tx?: EvalTx): Promise<RunRecord | undefined>;
  lastCompletedRun(goldenSetId: string, tx?: EvalTx): Promise<RunRecord | undefined>;
  createRun(tx: EvalTx, input: RunToCreate): Promise<RunRecord>;
  /** Save the outcome of a run and the summary on its golden set, together. */
  completeRun(tx: EvalTx, id: string, outcome: RunOutcome): Promise<RunRecord>;
  failRun(tx: EvalTx, id: string): Promise<RunRecord>;
}
