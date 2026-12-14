/**
 * @file    isolation-tiers.service.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Holds the business rules of the isolation tier call. In plain words: a platform administrator sets the tier of a tenant; a tenant that already holds data is not moved here, because the planned, tested move is a later job.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/isolation-tiers.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-008
 * @subtask ST-TEN01-008-BE-02
 */

import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import { ISOLATION_TIER_FIELD_RULES as Dto } from '../isolation-tier-rules';
import type { IsolationTier, TenantOnboardingRepository, TenantRecord } from '../repositories/tenant-onboarding';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort, OnboardingSettings } from './tenant-onboarding.types';

/**
 * IsolationTiersService
 * Holds the business rules of the story.
 * In plain words: choose the isolation tier of a tenant that is still being set up; a tenant with data keeps its tier until the
 * planned move exists; the tier must be one this installation offers; every change is audited with the old and new tier.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-008; workflows W22, W23; frd FR-156.1, FR-156.2, FR-156.3, FR-156.4; contracts API-TEN-12
 * @story    US-TEN01-008
 * @contract API-TEN-12
 * @ac       AC-TEN-12, AC-SEC-PADM-06-01, AC-SEC-PADM-06-03, AC-SEC-PADM-06-04, AC-SEC-PADM-06-05
 * @owasp   A01 AC-SEC-PADM-06-01
 * @owasp   A03 AC-SEC-PADM-06-03
 * @owasp   A09 AC-SEC-PADM-06-04
 */
export class IsolationTiersService {
  constructor(
    private readonly tenants: TenantOnboardingRepository,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly settings: OnboardingSettings,
  ) {}

  /**
   * Set isolation tier.
   * In plain words: set the tier of the tenant named in the path; the same tier again changes nothing.
   *
   * @contract API-TEN-12
   * @ac       AC-TEN-12, AC-SEC-PADM-06-03, AC-SEC-PADM-06-04, AC-SEC-PADM-06-05
   * @param   caller - the session of the platform administrator
   * @param   params - the path with tenant_id
   * @param   input - the body with isolation_tier
   * @param   key - the idempotency key, when sent
   * @returns the tenant row; throws FORBIDDEN, NOT_FOUND, VALIDATION_FAILED, TIER_MOVE_NOT_ALLOWED, TRANSITION_REFUSED
   */
  async setIsolationTier(caller: Caller, params: unknown, input: unknown, key?: string): Promise<TenantRecord> {
    if (caller.role !== PLATFORM_ADMIN) await this.refuse(caller, caller.tenantId, undefined, 'FORBIDDEN');
    const { id, tier } = await this.checked(caller, () => ({
      id: (this.validator.validate(Dto.idOnly, params) as { tenant_id: string }).tenant_id,
      tier: (this.validator.validate(Dto.set, input) as { isolation_tier: IsolationTier }).isolation_tier,
    }));
    if (!this.settings.availableTiers.includes(tier)) {
      await this.refuse(caller, id, id, 'VALIDATION_FAILED', ['isolation_tier']);
    }
    return this.once(caller, id, key, () => this.tenants.inTransaction(async (tx) => {
      const current = await this.tenants.find(id, tx);
      if (!current) throw new Error('NOT_FOUND');
      if (current.isolationTier === tier) return current;
      if (current.status === 'deleting' || current.status === 'removed') await this.refuse(caller, id, id, 'TRANSITION_REFUSED');
      if (current.status !== 'onboarding') await this.refuse(caller, id, id, 'TIER_MOVE_NOT_ALLOWED');
      const saved = await this.tenants.save(tx, { id, isolationTier: tier, actorId: caller.userId });
      await this.record(caller, id, id, 'success', { isolationTier: { old: current.isolationTier, new: tier } });
      return saved;
    }));
  }

  private async refuse(caller: Caller, tenantId: string, targetId: string | undefined, code: string, fields?: string[]): Promise<never> {
    await this.record(caller, tenantId, targetId, 'refused', { code, ...(fields ? { fields } : {}) });
    if (fields) throw Object.assign(new Error(code), { fields: fields.map((f): FieldProblem => ({ field: f, problem: 'not available' })) });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T): Promise<T> {
    try {
      return check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.record(caller, caller.tenantId, undefined, 'refused', { code: (e as Error).message, fields: fields?.map((f) => f.field) });
      throw e;
    }
  }

  private once<T>(caller: Caller, id: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:tier:${id}:${key}`, run) : run();
  }

  private record(caller: Caller, tenantId: string, targetId: string | undefined, result: AuditEntryInput['result'], detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action: 'tenant.isolation_tier_set', tenantId, targetId, result, detail });
  }
}
