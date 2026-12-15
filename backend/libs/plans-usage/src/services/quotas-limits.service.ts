/**
 * @file    quotas-limits.service.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Holds the business rules of quotas and limits. In plain words: a platform administrator reads and sets the limits of any tenant; a tenant administrator reads its own; the limits come from the plan unless set for the tenant; a request that would pass a hard limit is refused with the limit named and how to raise it, a request near a soft limit goes on and warns.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/services/quotas-limits.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-005
 * @ac       AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-04, API-USG-05
 * @subtask  ST-USG01-005-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import { decideUse, effectiveLimits, overrideProblems, checkQuotaBody } from '../quota-rules';
import type { EffectiveLimit, UseDecision } from '../quota-rules';
import type { LimitKey, Limits } from '../plan-rules';
import { LIMIT_OF, periodOf } from '../metering-rules';
import type { UsageTotalsPort } from '../metering-rules';
import type { QuotasLimitsRepository } from '../repositories/quotas-limits';

export interface QuotaView { tenantId: string; limits: (EffectiveLimit & { used: number | null })[]; updatedAt?: Date }
/** The default limits of the tenant's plan (the plan service answers this). */
export interface PlanLimitsPort { limitsOf(tenantId: string): Promise<Limits> }
/** Where a warning goes (mail to the tenant administrator). Until the notification channel is built, a stand-in does nothing. */
export interface QuotaAlertPort { warn(tenantId: string, decision: UseDecision): Promise<void> }
/** An error that carries the limit reached and how to raise it; the controller adds the hint to the message. */
export class LimitReached extends Error {
  constructor(readonly hint: string) { super('LIMIT_REACHED'); }
}
const ID = { tenant_id: { type: 'string', min: 36, max: 36, pattern: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i } } as const;

/**
 * QuotasLimitsService
 * Holds the business rules of the story.
 * In plain words: the answer for a tenant is the plan's default limits with the tenant's own values on top; only the platform administrator writes;
 * the tenant is always the one named in the path and a tenant administrator can name only its own; a hard limit stops new use only, work already accepted finishes.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-005; workflows W29, W30; frd FR-182; contracts API-USG-04, API-USG-05
 * @story    US-USG01-005
 * @contract API-USG-04, API-USG-05
 * @ac       AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @owasp   A01 AC-SEC-USG-01
 * @owasp   A03 AC-SEC-USG-02
 * @owasp   A04 AC-SEC-USG-03
 * @owasp   A09 AC-SEC-USG-04
 */
export class QuotasLimitsService {
  constructor(
    private readonly repo: QuotasLimitsRepository,
    private readonly plans: PlanLimitsPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly alerts: QuotaAlertPort,
    /** The records of the metering; without them the use is not shown. */
    private readonly usage?: UsageTotalsPort,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /**
   * Read the quota of a tenant.
   * In plain words: for each limit, the hard and the soft value and where each comes from (plan or tenant); the use so far is filled in when metering is built.
   *
   * @contract API-USG-04
   * @ac       AC-USG-03, AC-SEC-USG-01
   */
  async getTenantQuota(caller: Caller, params: unknown): Promise<QuotaView> {
    if (caller.role !== 'A3' && caller.role !== 'A4') await this.refuse(caller, 'FORBIDDEN');
    const id = await this.checked(caller, () => (this.validator.validate(ID, params) as { tenant_id: string }).tenant_id);
    if (!(await this.reaches(caller, id))) return this.refuse(caller, 'NOT_FOUND', id);
    return this.viewOf(id);
  }

  /**
   * Set the quota of a tenant.
   * In plain words: the whole list of the tenant's own limits replaces the earlier one (an empty list goes back to the plan); a soft limit may not be above the hard limit that counts; a repeat with the same key has no second effect.
   *
   * @contract API-USG-05
   * @ac       AC-SEC-USG-02, AC-SEC-USG-04
   */
  async setTenantQuota(caller: Caller, params: unknown, input: unknown, key?: string): Promise<QuotaView> {
    if (caller.role !== 'A3') await this.refuse(caller, 'FORBIDDEN');
    const id = await this.checked(caller, () => (this.validator.validate(ID, params) as { tenant_id: string }).tenant_id);
    const own = await this.checked(caller, () => checkQuotaBody(input));
    return this.once(caller, `set:${id}`, key, async () => {
      if (!(await this.repo.tenantExists(id))) return this.refuse(caller, 'NOT_FOUND', id);
      const planLimits = await this.plans.limitsOf(id);
      const problems = overrideProblems(planLimits, own);
      if (problems.length) await this.checked(caller, () => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems }); });
      await this.repo.inTransaction(async (tx) => {
        await this.repo.save(tx, { tenantId: id, overrides: own, actorId: caller.userId });
        await this.audit.write({ actorId: caller.userId, action: 'quota.changed', tenantId: id, result: 'success', detail: { tenant_id: id, limits: Object.keys(own) } });
      });
      return this.viewOf(id);
    });
  }

  /**
   * Check a new request against the limits (called by the metering and the intake of documents).
   * In plain words: a request that would pass a hard limit is refused with the limit and how to raise it; one that reaches a soft limit goes on and the tenant administrator is warned; a measure with no limit is not checked.
   * Only new requests are checked here; work that was accepted before the limit was reached is not stopped.
   *
   * @contract API-USG-05
   * @ac       AC-USG-03, AC-USG-04
   */
  async checkUse(tenantId: string, key: LimitKey, used: number, add = 1): Promise<UseDecision> {
    const limit = (await this.viewOf(tenantId)).limits.find((l) => l.key === key);
    if (!limit) return { state: 'ok', key, limit: 0, used };
    const decision = decideUse(limit, used, add);
    if (decision.state === 'blocked') {
      await this.audit.write({ actorId: 'system', action: 'quota.blocked', tenantId, result: 'refused', detail: { limit: key, hard: limit.hard } });
      throw new LimitReached(decision.message as string);
    }
    if (decision.state === 'warn') await this.alerts.warn(tenantId, decision).catch(() => undefined);
    return decision;
  }

  /** The platform administrator reaches every tenant; a tenant administrator only its own. */
  private async reaches(caller: Caller, id: string): Promise<boolean> {
    if (caller.role !== 'A3' && id !== caller.tenantId) return false;
    return this.repo.tenantExists(id);
  }

  /** The limits that count for a tenant, with the use of this month where the measure is counted. */
  async limitsFor(tenantId: string): Promise<EffectiveLimit[]> {
    return (await this.viewOf(tenantId)).limits.map(({ used: _used, ...limit }) => limit);
  }

  private async viewOf(tenantId: string): Promise<QuotaView> {
    const [plan, row] = await Promise.all([this.plans.limitsOf(tenantId), this.repo.find(tenantId)]);
    const period = periodOf(undefined, this.clock());
    const totals = this.usage ? await this.usage.totals({ tenantId, from: period.from, to: period.to }) : undefined;
    const usedOf = (key: LimitKey): number | null => {
      const metric = (Object.entries(LIMIT_OF) as [keyof typeof LIMIT_OF, { key: LimitKey; perUnit: number }][]).find(([, m]) => m.key === key);
      return totals && metric ? Math.ceil((totals[metric[0]] ?? 0) / metric[1].perUnit) : null;
    };
    return { tenantId, limits: effectiveLimits(plan, row?.overrides ?? {}).map((l) => ({ ...l, used: usedOf(l.key) })), updatedAt: row?.updatedAt };
  }

  private async refuse(caller: Caller, code: string, tenantId?: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'quota.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, ...(tenantId ? { tenant_id: tenantId } : {}) } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'quota.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }

  private once<T>(caller: Caller, scope: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:${scope}:${key}`, run) : run();
  }
}
