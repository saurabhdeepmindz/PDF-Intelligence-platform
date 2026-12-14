/**
 * @file    in-memory-route-rules.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * A stand-in of the routing records for tests. In plain words: the same behaviour as the database repository over a map the test fills.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-011
 * @ac       AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-07, API-PIP-08
 * @subtask  ST-PIP01-011-BE-03
 */


import type { ConditionalRoutingRepository, RoutedPipeline, RouteRecord, RouteTx } from '../repositories/conditional-routing';
import type { RouteRule } from '../routing-rules';

export class InMemoryRouteRules implements ConditionalRoutingRepository {
  pipelines = new Map<string, RoutedPipeline>();
  records = new Map<string, RouteRecord>();
  async inTransaction<T>(work: (tx: RouteTx) => Promise<T>): Promise<T> {
    const before = new Map(this.records);
    try { return await work({ kind: 'routing-tx' }); } catch (e) { this.records = before; throw e; }
  }
  async findPipeline(id: string): Promise<RoutedPipeline | undefined> { return this.pipelines.get(id); }
  async get(pipelineId: string): Promise<RouteRecord | undefined> { return this.records.get(pipelineId); }
  async save(_tx: RouteTx, o: { pipelineId: string; rules: RouteRule[]; expectedVersion: number; actorId: string }): Promise<RouteRecord | undefined> {
    const have = this.records.get(o.pipelineId);
    if ((have?.version ?? 0) !== o.expectedVersion) return undefined;
    const next = { pipelineId: o.pipelineId, rules: structuredClone(o.rules), version: o.expectedVersion + 1, updatedAt: new Date() };
    this.records.set(o.pipelineId, next);
    return next;
  }
}
