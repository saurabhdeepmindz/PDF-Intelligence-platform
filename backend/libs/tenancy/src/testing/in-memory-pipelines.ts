/**
 * @file    in-memory-pipelines.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * A stand-in of the pipeline and job records for tests and test mode. In plain words: the same behaviour as the database repository, held in memory, with the four ready-made pipelines and a transaction that undoes its writes when it fails.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-005
 * @ac       AC-PIP-01, AC-PIP-02, AC-PIP-03, AC-SEC-PADM-13-01, AC-SEC-PADM-13-02, AC-SEC-PADM-13-03, AC-SEC-PADM-13-04, AC-SEC-PADM-13-05
 * @contract API-PIP-01, API-PIP-02, API-PIP-05
 * @subtask  ST-PIP01-005-BE-03
 */


import { READY_MADE, plain } from '../pipeline-rules';
import type { JobRecord, JobsToCreate, PipelinePage, PipelineRecord, PipelineTx, PredefinedPipelinesRepository } from '../repositories/predefined-pipelines';

export class InMemoryPipelines implements PredefinedPipelinesRepository {
  pipelines = new Map<string, PipelineRecord>(READY_MADE.map((p) => [p.id, { id: p.id, scopeKey: 'platform', name: p.name, description: p.description, steps: plain(p.steps), predefined: true, version: 1, updatedAt: new Date() }]));
  jobs: JobRecord[] = [];
  private counter = 0;
  async inTransaction<T>(work: (tx: PipelineTx) => Promise<T>): Promise<T> {
    const before = [...this.jobs];
    try { return await work({ kind: 'pipeline-tx' }); } catch (e) { this.jobs = before; throw e; }
  }
  async find(id: string): Promise<PipelineRecord | undefined> { return this.pipelines.get(id); }
  async list(o: { tenantId?: string; limit: number; cursor?: string }): Promise<PipelinePage> {
    const all = [...this.pipelines.values()].filter((p) => p.scopeKey === 'platform' || p.scopeKey === o.tenantId)
      .sort((a, b) => Number(b.predefined) - Number(a.predefined) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
    const start = o.cursor ? all.findIndex((p) => p.id === Buffer.from(o.cursor as string, 'base64url').toString('utf8')) + 1 : 0;
    const items = all.slice(start, start + o.limit);
    return { items, nextCursor: start + o.limit < all.length ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async createJobs(_tx: PipelineTx, i: JobsToCreate): Promise<JobRecord[]> {
    const made = i.documentIds.map((documentId): JobRecord => ({
      id: `00000000-0000-4000-9100-${String(++this.counter).padStart(12, '0')}`, tenantId: i.tenantId, pipelineId: i.pipeline.id, pipelineVersion: i.pipeline.version, documentId, state: 'queued', priority: i.priority ?? 'normal', runAfter: i.runAfter,
      steps: i.pipeline.steps.filter((s) => s.enabled).map((s, position) => ({ position, step: s.step, state: 'queued' })), createdAt: new Date(),
    }));
    this.jobs.push(...made);
    return made;
  }
}
