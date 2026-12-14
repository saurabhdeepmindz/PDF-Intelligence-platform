/**
 * @file    in-memory-routing.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * A stand-in of the routing records for tests and test mode. In plain words: the same behaviour as the database repository, held in memory, with a transaction that undoes its writes when it fails.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-006
 * @subtask  ST-AIG01-006-BE-03
 */
import { DEFAULT_TIMEOUT_SECONDS } from '../ai-routing-rules';
import type { ModelRoutingFallbackRepository, RoutingRecord, RoutingToSave, RoutingTx } from '../repositories/model-routing-fallback';

export class InMemoryRouting implements ModelRoutingFallbackRepository {
  rows = new Map<string, RoutingRecord>();
  async inTransaction<T>(work: (tx: RoutingTx) => Promise<T>): Promise<T> {
    const before = new Map(this.rows);
    try { return await work({ kind: 'routing-tx' }); } catch (e) { this.rows = before; throw e; }
  }
  async find(scopeKey: string): Promise<RoutingRecord | undefined> { return this.rows.get(scopeKey); }
  async save(_tx: RoutingTx, i: RoutingToSave): Promise<RoutingRecord> {
    const old = this.rows.get(i.scopeKey) ?? { scopeKey: i.scopeKey, rules: [], timeoutSeconds: DEFAULT_TIMEOUT_SECONDS, forbiddenProviderIds: [], updatedAt: new Date(), updatedBy: i.actorId };
    const next = { ...old, ...(i.rules !== undefined ? { rules: i.rules } : {}), ...(i.timeoutSeconds !== undefined ? { timeoutSeconds: i.timeoutSeconds } : {}), ...(i.forbiddenProviderIds !== undefined ? { forbiddenProviderIds: i.forbiddenProviderIds } : {}), updatedAt: new Date(), updatedBy: i.actorId };
    this.rows.set(i.scopeKey, next);
    return next;
  }
}
