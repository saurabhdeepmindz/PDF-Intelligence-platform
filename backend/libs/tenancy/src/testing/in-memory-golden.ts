/**
 * @file    in-memory-golden.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * A stand-in of the golden set records for tests. In plain words: the same behaviour as the database repository, held in memory, with a transaction that undoes its writes when it fails.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-011
 * @ac       AC-AIG-17, AC-AIG-18, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @subtask  ST-AIG01-011-BE-03
 */


import type { EvalTx, EvaluationQualityBenchmarksRepository, GoldenSetPage, GoldenSetRecord, GoldenSetToCreate, RunOutcome, RunRecord, RunToCreate } from '../repositories/evaluation-quality-benchmarks';

export class InMemoryGolden implements EvaluationQualityBenchmarksRepository {
  sets = new Map<string, GoldenSetRecord>();
  runs = new Map<string, RunRecord>();
  private n = 0;
  async inTransaction<T>(work: (tx: EvalTx) => Promise<T>): Promise<T> {
    const s = new Map([...this.sets].map(([k, v]) => [k, { ...v }]));
    const r = new Map([...this.runs].map(([k, v]) => [k, { ...v }]));
    try { return await work({ kind: 'eval-tx' }); } catch (e) { this.sets = s; this.runs = r; throw e; }
  }
  async findSet(id: string): Promise<GoldenSetRecord | undefined> { return this.sets.get(id); }
  async nameTaken(scopeKey: string, name: string): Promise<boolean> { return [...this.sets.values()].some((s) => s.scopeKey === scopeKey && s.name.toLowerCase() === name.toLowerCase()); }
  async countSets(scopeKey: string): Promise<number> { return [...this.sets.values()].filter((s) => s.scopeKey === scopeKey).length; }
  async listSets(o: { scopeKey: string; limit: number; cursor?: string }): Promise<GoldenSetPage> {
    const all = [...this.sets.values()].filter((s) => s.scopeKey === o.scopeKey).sort((a, b) => a.id.localeCompare(b.id));
    const after = o.cursor ? Buffer.from(o.cursor, 'base64url').toString('utf8') : undefined;
    const rest = after ? all.filter((s) => s.id > after) : all;
    const items = rest.slice(0, o.limit);
    return { items, nextCursor: rest.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async createSet(_tx: EvalTx, i: GoldenSetToCreate): Promise<GoldenSetRecord> {
    if (await this.nameTaken(i.scopeKey, i.name)) throw new Error('GOLDEN_NAME_TAKEN');
    this.n += 1;
    const made: GoldenSetRecord = { id: `00000000-0000-4000-8d00-${String(this.n).padStart(12, '0')}`, scopeKey: i.scopeKey, tenantId: i.tenantId, name: i.name, documentType: i.documentType, items: i.items, createdAt: new Date() };
    this.sets.set(made.id, made);
    return made;
  }
  async findRun(id: string): Promise<RunRecord | undefined> { return this.runs.get(id); }
  async openRun(goldenSetId: string): Promise<RunRecord | undefined> { return [...this.runs.values()].find((r) => r.goldenSetId === goldenSetId && r.state === 'queued'); }
  async lastCompletedRun(goldenSetId: string): Promise<RunRecord | undefined> {
    return [...this.runs.values()].filter((r) => r.goldenSetId === goldenSetId && r.state === 'completed').sort((a, b) => (b.completedAt?.getTime() ?? 0) - (a.completedAt?.getTime() ?? 0))[0];
  }
  async createRun(_tx: EvalTx, i: RunToCreate): Promise<RunRecord> {
    this.n += 1;
    const made: RunRecord = { id: `00000000-0000-4000-8e00-${String(this.n).padStart(12, '0')}`, ...i, state: 'queued', createdAt: new Date() };
    this.runs.set(made.id, made);
    return made;
  }
  async completeRun(_tx: EvalTx, id: string, o: RunOutcome): Promise<RunRecord> {
    const r = this.runs.get(id) as RunRecord;
    const next: RunRecord = { ...r, state: 'completed', accuracyPermille: o.accuracyPermille, worseCount: o.worseCount, results: o.results, comparedTo: o.comparedTo, completedAt: o.completedAt };
    this.runs.set(id, next);
    const set = this.sets.get(r.goldenSetId) as GoldenSetRecord;
    this.sets.set(set.id, { ...set, lastRun: { runId: id, accuracyPermille: o.accuracyPermille, worseCount: o.worseCount, completedAt: o.completedAt.toISOString() } });
    return next;
  }
  async failRun(_tx: EvalTx, id: string): Promise<RunRecord> {
    const next: RunRecord = { ...(this.runs.get(id) as RunRecord), state: 'failed', completedAt: new Date() };
    this.runs.set(id, next);
    return next;
  }
}
