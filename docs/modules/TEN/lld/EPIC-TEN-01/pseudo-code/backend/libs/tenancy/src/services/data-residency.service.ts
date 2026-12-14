/**
 * @file    data-residency.service.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Holds the business rules of the data region call. In plain words: a platform administrator sets the region of a tenant; a tenant that already holds data is not moved here, because the planned, tested move is a later job.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/data-residency.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-010
 * @subtask ST-TEN01-010-BE-02
 */

import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import { REGION_FIELD_RULES as Dto } from '../region-rules';
import type { TenantOnboardingRepository, TenantRecord } from '../repositories/tenant-onboarding';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort, OnboardingSettings } from './tenant-onboarding.types';

/**
 * DataResidencyService
 * Holds the business rules of the story.
 * In plain words: choose the data region of a tenant that is still being set up; a tenant with data keeps its region until the
 * planned move exists; the region must be one this installation offers; every change is audited with the old and new region.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-010; workflows W22, W23; frd FR-158.1, FR-158.2, FR-158.3, FR-158.4; contracts API-TEN-11
 * @story    US-TEN01-010
 * @contract API-TEN-11
 * @ac       AC-TEN-17, AC-TEN-18, AC-TEN-19, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
 * @owasp   A01 AC-SEC-TEN-01
 * @owasp   A03 AC-SEC-TEN-02
 * @owasp   A09 AC-SEC-TEN-04
 */
export class DataResidencyService {
  constructor(
    private readonly tenants: TenantOnboardingRepository,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly settings: OnboardingSettings,
  ) {}

  /**
   * Set data region.
   * In plain words: set the region of the tenant named in the path; the same region again changes nothing.
   *
   * @contract API-TEN-11
   * @ac       AC-TEN-18, AC-TEN-19, AC-SEC-TEN-02, AC-SEC-TEN-04
   * @param   caller - the session of the platform administrator
   * @param   params - the path with tenant_id
   * @param   input - the body with region
   * @param   key - the idempotency key, when sent
   * @returns the tenant row; throws FORBIDDEN, NOT_FOUND, VALIDATION_FAILED, REGION_MOVE_NOT_ALLOWED, TRANSITION_REFUSED
   */
  async setTenantRegion(caller: Caller, params: unknown, input: unknown, key?: string): Promise<TenantRecord> {
    if (caller.role !== PLATFORM_ADMIN) await this.refuse(caller, caller.tenantId, undefined, 'FORBIDDEN');
    const { id, region } = await this.checked(caller, () => ({
      id: (this.validator.validate(Dto.idOnly, params) as { tenant_id: string }).tenant_id,
      region: (this.validator.validate(Dto.set, input) as { region: string }).region,
    }));
    if (!this.settings.availableRegions.includes(region)) {
      await this.refuse(caller, id, id, 'VALIDATION_FAILED', ['region']);
    }
    return this.once(caller, id, key, () => this.tenants.inTransaction(async (tx) => {
      const current = await this.tenants.find(id, tx);
      if (!current) throw new Error('NOT_FOUND');
      if (current.region === region) return current;
      if (current.status === 'deleting' || current.status === 'removed') await this.refuse(caller, id, id, 'TRANSITION_REFUSED');
      if (current.status !== 'onboarding') await this.refuse(caller, id, id, 'REGION_MOVE_NOT_ALLOWED');
      const saved = await this.tenants.save(tx, { id, region, actorId: caller.userId });
      await this.record(caller, id, id, 'success', { region: { old: current.region, new: region } });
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
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:region:${id}:${key}`, run) : run();
  }

  private record(caller: Caller, tenantId: string, targetId: string | undefined, result: AuditEntryInput['result'], detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action: 'tenant.region_set', tenantId, targetId, result, detail });
  }
}
