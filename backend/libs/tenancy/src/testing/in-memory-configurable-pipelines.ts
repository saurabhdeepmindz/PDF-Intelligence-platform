/**
 * @file    in-memory-configurable-pipelines.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * A stand-in of the tenant pipelines for tests and test mode. In plain words: the same behaviour as the database repository, sharing the pipelines of the in-memory pipeline records, with a transaction that undoes its writes when it fails.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-006
 * @ac       AC-PIP-04, AC-PIP-05, AC-PIP-06, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-04, API-PIP-03
 * @subtask  ST-PIP01-006-BE-03
 */


import type { ConfigurablePipelinesRepository, ConfigurableTx, PipelineChange, PipelineToCreate } from '../repositories/configurable-pipelines';
import type { PipelineRecord } from '../repositories/predefined-pipelines';
import type { InMemoryPipelines } from './in-memory-pipelines';

export class InMemoryConfigurablePipelines implements ConfigurablePipelinesRepository {
  private counter = 0;
  constructor(private readonly shared: InMemoryPipelines) {}
  async inTransaction<T>(work: (tx: ConfigurableTx) => Promise<T>): Promise<T> {
    const before = new Map(this.shared.pipelines);
    try { return await work({ kind: 'configurable-tx' }); } catch (e) { this.shared.pipelines = before; throw e; }
  }
  async find(id: string): Promise<PipelineRecord | undefined> { return this.shared.pipelines.get(id); }
  async nameTaken(scopeKey: string, name: string, exceptId?: string): Promise<boolean> {
    return [...this.shared.pipelines.values()].some((p) => p.scopeKey === scopeKey && p.id !== exceptId && p.name.toLowerCase() === name.toLowerCase());
  }
  async countOwn(scopeKey: string): Promise<number> { return [...this.shared.pipelines.values()].filter((p) => p.scopeKey === scopeKey).length; }
  async create(_tx: ConfigurableTx, i: PipelineToCreate): Promise<PipelineRecord> {
    const made: PipelineRecord = { id: `00000000-0000-4000-9200-${String(++this.counter).padStart(12, '0')}`, scopeKey: i.tenantId, name: i.name, description: i.description, steps: structuredClone(i.steps), predefined: false, version: 1, copyOf: i.copyOf, updatedAt: new Date() };
    this.shared.pipelines.set(made.id, made);
    return made;
  }
  async update(_tx: ConfigurableTx, id: string, expectedVersion: number, c: PipelineChange): Promise<PipelineRecord | undefined> {
    const old = this.shared.pipelines.get(id);
    if (!old || old.predefined || old.version !== expectedVersion) return undefined;
    const next: PipelineRecord = { ...old, ...(c.name !== undefined ? { name: c.name } : {}), ...(c.description !== undefined ? { description: c.description } : {}), ...(c.steps !== undefined ? { steps: structuredClone(c.steps) } : {}), version: c.version, updatedAt: new Date() };
    this.shared.pipelines.set(id, next);
    return next;
  }
}
