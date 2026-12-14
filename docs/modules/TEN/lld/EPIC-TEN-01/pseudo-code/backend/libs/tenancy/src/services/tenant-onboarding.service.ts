/**
 * @file    tenant-onboarding.service.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Holds the business rules of the story. In plain words: this is where the rule of the story is carried out.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/tenant-onboarding.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-02
 */

import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator, StateGuard } from '@pdf/security';
import { TENANT_FIELD_RULES as Dto } from '../tenant-field-rules';
import type { TenantOnboardingRepository, TenantRecord, TenantToSave } from '../repositories/tenant-onboarding';
import { checkCreate } from './tenant-create-check';
import { cancelDeletionPlan, deletionPlan, reactivatePlan, repositoryRefusal, suspendPlan } from './tenant-life-cycle';
import { DEFAULT_LIMIT, PLATFORM_ADMIN, TENANT_TRANSITIONS } from './tenant-onboarding.types';
import type { AuditPort, Caller, IdempotencyPort, IsolationPort, JobReference, OnboardingSettings, Plan } from './tenant-onboarding.types';
/**
 * TenantOnboardingService
 * Holds the business rules of the story.
 * In plain words: this is where the rule of the story is carried out. The guard has already checked the right to call; this
 * class checks the fields, the life-cycle step and the visibility, saves in one transaction and writes the audit entry before
 * the transaction ends, so no change is left without a record.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-004; workflows W22, W23; frd FR-152.1, FR-152.2, FR-152.3, FR-152.4; contracts API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-05, API-TEN-06, API-TEN-07, API-TEN-08
 * @story    US-TEN01-004
 * @contract API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-05, API-TEN-06, API-TEN-07, API-TEN-08
 * @ac       AC-TEN-01, AC-TEN-02, AC-SEC-PADM-04-01, AC-SEC-PADM-04-02, AC-SEC-PADM-04-03, AC-SEC-PADM-04-04, AC-SEC-PADM-04-05, AC-SEC-PADM-04-06, AC-SEC-PADM-04-07
 * @owasp   A03 AC-SEC-PADM-04-03
 * @owasp   A09 AC-SEC-PADM-04-04
 * @owasp   A04 AC-SEC-PADM-04-05
 */
export class TenantOnboardingService {
  constructor(
    private readonly repo: TenantOnboardingRepository,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly states: StateGuard,
    private readonly isolation: IsolationPort,
    private readonly settings: OnboardingSettings,
    private readonly now: () => number = Date.now,
  ) {}

  /**
   * Create tenant.
   * In plain words: make a new tenant in the onboarding state; refuse a name or short code already used.
   *
   * @story    US-TEN01-004
   * @subtask  ST-TEN01-004-BE-02
   * @contract API-TEN-01
   * @ac       AC-TEN-01, AC-SEC-PADM-04-03, AC-SEC-PADM-04-04, AC-SEC-PADM-04-05
   * @dependencies RequestValidator.validate, TenantOnboardingRepository.save, AuditWriter.write
   * @param   caller - the session of the platform administrator
   * @param   input - the request body
   * @param   key - the idempotency key, when the caller sent one
   * @returns the new tenant row; throws FORBIDDEN or VALIDATION_FAILED
   */
  async createTenant(caller: Caller, input: unknown, key?: string): Promise<TenantRecord> {
    await this.requireAdmin(caller, 'tenant.create', caller.tenantId);
    const fields = await this.checked(caller, 'tenant.create', caller.tenantId, () => checkCreate(this.validator, this.settings, input));
    return this.once(caller, 'create', key, () => this.repo.inTransaction(async (tx) => {
      const saved = await this.repo.save(tx, { ...fields, status: 'onboarding', actorId: caller.userId }).catch((e: unknown) => {
        throw repositoryRefusal(e);
      });
      await this.record(caller, 'tenant.created', saved.id, saved.id, 'success', { name: saved.name, shortCode: saved.shortCode });
      return saved;
    }));
  }

  /**
   * List tenants.
   * In plain words: a page of tenants; a platform administrator sees all, anyone else sees only their own.
   *
   * @story    US-TEN01-004
   * @subtask  ST-TEN01-004-BE-02
   * @contract API-TEN-02
   * @ac       AC-TEN-01, AC-SEC-PADM-04-02
   * @dependencies RequestValidator.validate, TenantOnboardingRepository.list
   * @param   caller - the session
   * @param   query - limit and cursor
   * @returns the page and the cursor of the next page, when there is one
   */
  async listTenants(caller: Caller, query: unknown): Promise<{ items: TenantRecord[]; nextCursor?: string }> {
    const q = this.validator.validate(Dto.list, query) as { limit?: number; cursor?: string };
    return this.repo.list({ limit: q.limit ?? DEFAULT_LIMIT, cursor: q.cursor, onlyId: this.seesAll(caller) ? undefined : caller.tenantId });
  }

  /**
   * Get tenant.
   * In plain words: one tenant; another tenant's row looks like it does not exist.
   *
   * @story    US-TEN01-004
   * @subtask  ST-TEN01-004-BE-02
   * @contract API-TEN-03
   * @ac       AC-TEN-01, AC-SEC-PADM-04-02
   * @dependencies RequestValidator.validate, TenantOnboardingRepository.find
   * @param   caller - the session
   * @param   params - the path with tenant_id
   * @returns the tenant row; throws NOT_FOUND
   */
  async getTenant(caller: Caller, params: unknown): Promise<TenantRecord> {
    const { tenant_id: id } = this.validator.validate(Dto.idOnly, params) as { tenant_id: string };
    await this.isolation.checkFR153_2(caller, id).catch((e: Error) => { throw e.message === 'CROSS_TENANT_REFUSED' ? new Error('NOT_FOUND') : e; });
    const found = await this.repo.find(id);
    if (!found) throw new Error('NOT_FOUND');
    return found;
  }

  /**
   * Suspend tenant.
   * In plain words: stop new work for a tenant; data stays and the tenant administrator can still sign in.
   *
   * @story    US-TEN01-004
   * @subtask  ST-TEN01-004-BE-02
   * @contract API-TEN-05
   * @ac       AC-TEN-01, AC-SEC-PADM-04-04, AC-SEC-PADM-04-05
   * @dependencies StateGuard.assertTransition, TenantOnboardingRepository.save, AuditWriter.write
   * @param   caller - the session of the platform administrator
   * @param   params - the path with tenant_id
   * @param   body - an optional reason
   * @param   key - the idempotency key, when sent
   * @returns the changed row; throws FORBIDDEN, NOT_FOUND, TRANSITION_REFUSED
   */
  suspendTenant(caller: Caller, params: unknown, body: unknown, key?: string): Promise<TenantRecord> {
    return this.change(caller, 'tenant.suspended', params, body, key, (t) => suspendPlan(t));
  }

  /**
   * Reactivate tenant.
   * In plain words: let a suspended tenant work again, in the state it had before.
   *
   * @story    US-TEN01-004
   * @subtask  ST-TEN01-004-BE-02
   * @contract API-TEN-06
   * @ac       AC-TEN-01, AC-SEC-PADM-04-04, AC-SEC-PADM-04-05
   * @dependencies StateGuard.assertTransition, TenantOnboardingRepository.save, AuditWriter.write
   * @param   caller - the session of the platform administrator
   * @param   params - the path with tenant_id
   * @param   body - an optional reason
   * @param   key - the idempotency key, when sent
   * @returns the changed row
   */
  reactivateTenant(caller: Caller, params: unknown, body: unknown, key?: string): Promise<TenantRecord> {
    return this.change(caller, 'tenant.reactivated', params, body, key, (t) => reactivatePlan(t));
  }

  /**
   * Request tenant deletion.
   * In plain words: start the waiting period before the tenant's data is removed; nothing is removed now.
   *
   * @story    US-TEN01-004
   * @subtask  ST-TEN01-004-BE-02
   * @contract API-TEN-07
   * @ac       AC-TEN-02, AC-SEC-PADM-04-04
   * @dependencies StateGuard.assertTransition, TenantOnboardingRepository.save, AuditWriter.write
   * @param   caller - the session of the platform administrator
   * @param   params - the path with tenant_id
   * @param   body - an optional reason
   * @param   key - the idempotency key, when sent
   * @returns the changed row and the job reference the caller can follow
   */
  async requestTenantDeletion(caller: Caller, params: unknown, body: unknown, key?: string): Promise<{ tenant: TenantRecord; job: JobReference }> {
    const tenant = await this.change(caller, 'tenant.deletion_requested', params, body, key, (t) => deletionPlan(t, this.now(), this.settings.deletionWaitDays));
    return { tenant, job: { job_id: `tenant-removal:${tenant.id}`, status_path: `/api/v1/tenants/${tenant.id}` } };
  }

  /**
   * Cancel tenant deletion.
   * In plain words: stop a deletion inside its waiting period and return the tenant to the state it had.
   *
   * @story    US-TEN01-004
   * @subtask  ST-TEN01-004-BE-02
   * @contract API-TEN-08
   * @ac       AC-TEN-02, AC-SEC-PADM-04-04, AC-SEC-PADM-04-05
   * @dependencies StateGuard.assertTransition, TenantOnboardingRepository.save, AuditWriter.write
   * @param   caller - the session of the platform administrator
   * @param   params - the path with tenant_id
   * @param   body - an optional reason
   * @param   key - the idempotency key, when sent
   * @returns the changed row; throws TRANSITION_REFUSED or WAITING_PERIOD_OVER
   */
  cancelTenantDeletion(caller: Caller, params: unknown, body: unknown, key?: string): Promise<TenantRecord> {
    return this.change(caller, 'tenant.deletion_cancelled', params, body, key, (t) => cancelDeletionPlan(t, this.now()));
  }

  /** The common path of the four life-cycle calls: check, find, step, save and audit in one transaction, once per key. */
  private async change(caller: Caller, action: string, params: unknown, body: unknown, key: string | undefined, plan: (t: TenantRecord) => Plan): Promise<TenantRecord> {
    await this.requireAdmin(caller, action, caller.tenantId);
    const { id, reason } = await this.checked(caller, action, caller.tenantId, () => ({
      id: (this.validator.validate(Dto.idOnly, params) as { tenant_id: string }).tenant_id,
      reason: (this.validator.validate(Dto.reason, body) as { reason?: string }).reason,
    }));
    return this.once(caller, `${action}:${id}`, key, () => this.repo.inTransaction(async (tx) => {
      const current = await this.repo.find(id, tx);
      if (!current) throw new Error('NOT_FOUND');
      let step: Plan;
      try {
        step = plan(current);
        this.states.assertTransition(TENANT_TRANSITIONS, current.status, step.to);
      } catch (e) {
        await this.record(caller, action, id, id, 'refused', { code: (e as Error).message, from: current.status });
        throw e;
      }
      const saved = await this.repo.save(tx, { id, status: step.to, ...step.patch, actorId: caller.userId });
      await this.record(caller, step.action, id, id, 'success', { from: current.status, to: step.to, ...(reason ? { reason } : {}) });
      return saved;
    }));
  }

  private seesAll(caller: Caller): boolean { return caller.role === PLATFORM_ADMIN; }

  private async requireAdmin(caller: Caller, action: string, tenantId: string): Promise<void> {
    if (this.seesAll(caller)) return;
    await this.record(caller, action, tenantId, undefined, 'refused', { code: 'FORBIDDEN' });
    throw new Error('FORBIDDEN');
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (names of fields only, never the values) and pass the error on. */
  private async checked<T>(caller: Caller, action: string, tenantId: string, check: () => T): Promise<T> {
    try {
      return check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.record(caller, action, tenantId, undefined, 'refused', { code: (e as Error).message, fields: fields?.map((f) => f.field) });
      throw e;
    }
  }

  private once<T>(caller: Caller, name: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:${name}:${key}`, run) : run();
  }

  private record(caller: Caller, action: string, tenantId: string, targetId: string | undefined, result: AuditEntryInput['result'], detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action, tenantId, targetId, result, detail });
  }
}
