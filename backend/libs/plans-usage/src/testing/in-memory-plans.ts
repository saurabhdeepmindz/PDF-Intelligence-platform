/**
 * @file    in-memory-plans.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Test stand-in of the plan records. In plain words: the same questions answered from a list in memory, with the same refusal for a used code.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-03
 */


import type { PlanPage, PlanRecord, PlanToCreate, PlanUpdate, PlansEntitlementsRepository, PlansTx } from '../repositories/plans-entitlements';

export class InMemoryPlans implements PlansEntitlementsRepository {
  plans = new Map<string, PlanRecord>();
  tenantPlans: Record<string, string> = {};
  now: () => Date = () => new Date();
  private n = 0;
  async inTransaction<T>(work: (tx: PlansTx) => Promise<T>): Promise<T> {
    const before = new Map(this.plans);
    try { return await work({ kind: 'plans-tx' }); } catch (e) { this.plans = before; throw e; }
  }
  async find(id: string): Promise<PlanRecord | undefined> { return this.plans.get(id); }
  async list(o: { limit: number; cursor?: string }): Promise<PlanPage> {
    const all = [...this.plans.values()];
    const start = o.cursor ? all.findIndex((p) => p.id === Buffer.from(o.cursor as string, 'base64url').toString('utf8')) + 1 : 0;
    const items = all.slice(start, start + o.limit);
    return { items, nextCursor: start + o.limit < all.length ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async allActive(): Promise<PlanRecord[]> { return [...this.plans.values()].filter((p) => p.status === 'active'); }
  async codeTaken(code: string): Promise<boolean> { return [...this.plans.values()].some((p) => p.code === code); }
  async count(): Promise<number> { return this.plans.size; }
  async create(_tx: PlansTx, i: PlanToCreate): Promise<PlanRecord> {
    if (await this.codeTaken(i.code)) throw new Error('PLAN_CODE_TAKEN');
    const made: PlanRecord = { id: `00000000-0000-4000-9400-${String(++this.n).padStart(12, '0')}`, code: i.code, name: i.name, features: i.features, limits: i.limits, status: 'active', createdAt: this.now(), updatedAt: this.now() };
    this.plans.set(made.id, made);
    return made;
  }
  async update(_tx: PlansTx, id: string, c: PlanUpdate): Promise<PlanRecord | undefined> {
    const cur = this.plans.get(id);
    if (!cur) return undefined;
    const next: PlanRecord = { ...cur, updatedAt: this.now() };
    if (c.name !== undefined) next.name = c.name;
    if (c.features !== undefined) next.features = c.features;
    if (c.limits !== undefined) next.limits = c.limits;
    if (c.status !== undefined) next.status = c.status;
    if (c.pending !== undefined) next.pending = c.pending ?? undefined;
    if (c.pendingFrom !== undefined) next.pendingFrom = c.pendingFrom ?? undefined;
    this.plans.set(id, next);
    return next;
  }
  async tenantCounts(planIds: string[]): Promise<Record<string, number>> {
    const out: Record<string, number> = {};
    for (const p of Object.values(this.tenantPlans)) if (planIds.includes(p)) out[p] = (out[p] ?? 0) + 1;
    return out;
  }
  async planOf(tenantId: string): Promise<string | undefined> { return this.tenantPlans[tenantId]; }
}
