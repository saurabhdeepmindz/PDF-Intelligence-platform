/**
 * @file    plans-entitlements.service.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Holds the business rules of plans and entitlements. In plain words: the platform administrator lists, creates and changes plans; a tenant administrator sees its own plan; a change takes effect at once or at the start of the next period; a feature that is not in the tenant's plan is refused with the plan that has it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/services/plans-entitlements.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import { DEFAULT_PLAN_PAGE, MAX_PLANS, PLAN_RULES, checkChange, checkCreate, effectiveOf, planNeededFor, startOfNextPeriod } from '../plan-rules';
import type { Limits, PlanSettings } from '../plan-rules';
import type { PlanRecord, PlansEntitlementsRepository } from '../repositories/plans-entitlements';

export interface PlanView { id: string; code: string; name: string; features: string[]; limits: Limits; status: string; pending?: Partial<PlanSettings> & { effectiveFrom: Date }; tenantCount?: number; createdAt: Date; updatedAt: Date }
/** What the other services ask: may this tenant use a feature, and what are its default limits. */
export interface EntitlementPort {
  requireFeature(tenantId: string, feature: string): Promise<void>;
  limitsOf(tenantId: string): Promise<Limits>;
}
/** An error that carries the plan the tenant needs; the controller adds the hint to the message. */
export class FeatureNotInPlan extends Error {
  constructor(readonly hint: string) { super('FEATURE_NOT_IN_PLAN'); }
}
const READERS = new Set(['A3', 'A4']);

/**
 * PlansEntitlementsService
 * Holds the business rules of the story.
 * In plain words: plans are shared by all tenants and written only by the platform administrator;
 * a tenant administrator reads only the plan its tenant stands on; a retired plan cannot be used by a new tenant but keeps serving the tenants on it, and a plan with tenants on it cannot be retired.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-006; workflows W29, W30; frd FR-183; contracts API-USG-01, API-USG-02, API-USG-03
 * @story    US-USG01-006
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @owasp   A01 AC-SEC-PADM-15-01
 * @owasp   A01 AC-SEC-PADM-15-02
 * @owasp   A09 AC-SEC-PADM-15-03
 * @owasp   A04 AC-SEC-PADM-15-04
 */
export class PlansEntitlementsService implements EntitlementPort {
  constructor(
    private readonly repo: PlansEntitlementsRepository,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly clock: () => Date = () => new Date(),
    /** The most plans the platform keeps; only the test environment, whose database keeps every plan its tests made, raises it. */
    private readonly maxPlans: number = MAX_PLANS,
  ) {}

  /**
   * List plans.
   * In plain words: the platform administrator sees every plan with the number of tenants on it; a tenant administrator sees only the plan of its own tenant.
   *
   * @contract API-USG-01
   * @ac       AC-SEC-PADM-15-01, AC-SEC-PADM-15-02
   */
  async listPlans(caller: Caller, query: unknown): Promise<{ items: PlanView[]; nextCursor?: string }> {
    if (!READERS.has(caller.role)) await this.refuse(caller, 'FORBIDDEN');
    const q = await this.checked(caller, () => this.validator.validate(PLAN_RULES.list, query) as { limit?: number; cursor?: string });
    const now = this.clock();
    if (caller.role !== 'A3') {
      const own = await this.repo.planOf(caller.tenantId);
      const plan = own ? await this.repo.find(own) : undefined;
      return { items: plan ? [this.view(plan, now)] : [] };
    }
    const page = await this.repo.list({ limit: q.limit ?? DEFAULT_PLAN_PAGE, cursor: q.cursor });
    const counts = await this.repo.tenantCounts(page.items.map((p) => p.id));
    return { items: page.items.map((p) => ({ ...this.view(p, now), tenantCount: counts[p.id] ?? 0 })), nextCursor: page.nextCursor };
  }

  /**
   * Create a plan.
   * In plain words: a new plan with its code, name, features and default limits; the code is used once; a repeat with the same key returns the first plan.
   *
   * @contract API-USG-02
   * @ac       AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
   */
  async createPlan(caller: Caller, input: unknown, key?: string): Promise<PlanView> {
    if (caller.role !== 'A3') await this.refuse(caller, 'FORBIDDEN');
    const req = await this.checked(caller, () => checkCreate(this.validator, input));
    return this.once(caller, 'create', key, async () => {
      const made = await this.repo.inTransaction(async (tx) => {
        if (await this.repo.codeTaken(req.code, tx)) await this.refuse(caller, 'PLAN_CODE_TAKEN');
        if ((await this.repo.count(tx)) >= this.maxPlans) await this.refuse(caller, 'PLAN_LIMIT_REACHED');
        const plan = await this.repo.create(tx, { code: req.code, name: req.name, features: req.features, limits: req.limits, actorId: caller.userId });
        await this.record(caller, 'plan.created', { plan_id: plan.id, code: plan.code });
        return plan;
      });
      return { ...this.view(made, this.clock()), tenantCount: 0 };
    });
  }

  /**
   * Change a plan.
   * In plain words: name, features, limits or status, at once or from the start of the next period; a plan with tenants on it cannot be retired; a change at once drops a change that was waiting.
   *
   * @contract API-USG-03
   * @ac       AC-USG-05, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
   */
  async changePlan(caller: Caller, params: unknown, input: unknown, key?: string): Promise<PlanView> {
    if (caller.role !== 'A3') await this.refuse(caller, 'FORBIDDEN');
    const id = await this.checked(caller, () => (this.validator.validate(PLAN_RULES.id, params) as { plan_id: string }).plan_id);
    const req = await this.checked(caller, () => checkChange(this.validator, input));
    return this.once(caller, `change:${id}`, key, async () => {
      const saved = await this.repo.inTransaction(async (tx) => {
        const found = await this.repo.find(id, tx);
        if (!found) return this.refuse(caller, 'PLAN_NOT_FOUND', id);
        const now = this.clock();
        const cur = effectiveOf(found, now);
        if (req.status === 'retired' && cur.status !== 'retired' && ((await this.repo.tenantCounts([id]))[id] ?? 0) > 0) await this.refuse(caller, 'PLAN_IN_USE', id);
        const fields = (['name', 'features', 'limits', 'status'] as const).filter((f) => req[f] !== undefined);
        const done = req.apply === 'now'
          ? await this.repo.update(tx, id, { name: req.name ?? cur.name, features: req.features ?? cur.features, limits: req.limits ?? cur.limits, status: req.status ?? cur.status, pending: null, pendingFrom: null, actorId: caller.userId })
          : await this.repo.update(tx, id, { pending: { name: req.name, features: req.features as PlanSettings['features'], limits: req.limits }, pendingFrom: startOfNextPeriod(now), actorId: caller.userId });
        if (!done) return this.refuse(caller, 'PLAN_NOT_FOUND', id);
        await this.record(caller, 'plan.changed', { plan_id: id, fields, apply: req.apply });
        return done;
      });
      return { ...this.view(saved, this.clock()), tenantCount: (await this.repo.tenantCounts([id]))[id] ?? 0 };
    });
  }

  /**
   * Check a feature for a tenant (called by the services of the other modules).
   * In plain words: refuses with the name of the cheapest plan that has the feature; a tenant with no plan, or a plan without the feature, is refused.
   *
   * @contract API-USG-03
   * @ac       AC-USG-05
   */
  async requireFeature(tenantId: string, feature: string): Promise<void> {
    const now = this.clock();
    const own = await this.repo.planOf(tenantId);
    const plan = own ? await this.repo.find(own) : undefined;
    if (plan && effectiveOf(plan, now).features.includes(feature)) return;
    const needed = planNeededFor(feature, await this.repo.allActive(), now);
    throw new FeatureNotInPlan(needed ? `This needs the ${needed.name} plan.` : 'No plan includes this feature yet.');
  }

  /** The default limits of the tenant's plan (the quota story adds tenant-specific changes on top). */
  async limitsOf(tenantId: string): Promise<Limits> {
    const own = await this.repo.planOf(tenantId);
    const plan = own ? await this.repo.find(own) : undefined;
    return plan ? effectiveOf(plan, this.clock()).limits : {};
  }

  private view(p: PlanRecord, now: Date): PlanView {
    const e = effectiveOf(p, now);
    return { id: e.id, code: e.code, name: e.name, features: e.features, limits: e.limits, status: e.status, pending: e.pending && e.pendingFrom ? { ...e.pending, effectiveFrom: e.pendingFrom } : undefined, createdAt: e.createdAt, updatedAt: e.updatedAt };
  }

  private async refuse(caller: Caller, code: string, planId?: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'plan.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, ...(planId ? { plan_id: planId } : {}) } });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'plan.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }

  private once<T>(caller: Caller, scope: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:${scope}:${key}`, run) : run();
  }

  private record(caller: Caller, action: string, detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action, tenantId: caller.tenantId, result: 'success', detail });
  }
}
