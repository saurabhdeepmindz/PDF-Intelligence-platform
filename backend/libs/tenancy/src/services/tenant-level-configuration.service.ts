/**
 * @file    tenant-level-configuration.service.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Holds the business rules of tenant-level configuration. In plain words: read a tenant's settings with the platform defaults
 * shown as such, change them (every change audited with old and new value), and ask for an export of the tenant's data.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/tenant-level-configuration.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-006
 * @subtask ST-TEN01-006-BE-02
 */
import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { TenantOnboardingRepository, TenantRecord } from '../repositories/tenant-onboarding';
import type { SettingsRecord, TenantSettingsRepository } from '../repositories/tenant-level-configuration';
import { TENANT_FIELD_RULES } from '../tenant-field-rules';
import { EXPORT_FIELD_RULES, checkSettingsPatch } from '../tenant-settings-rules';
import { repositoryRefusal } from './tenant-life-cycle';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller, ExportPort, IdempotencyPort, IsolationPort, JobReference } from './tenant-onboarding.types';
import { readable } from '../viewer-contrast';
import { applySettingsPatch, effectiveSettings } from './tenant-settings.merge';
import type { EffectiveSettings } from './tenant-settings.merge';

export interface TenantConfiguration { tenant: TenantRecord; settings: EffectiveSettings }
const CLOSED = new Set(['deleting', 'removed']);

/**
 * TenantLevelConfigurationService
 * Holds the business rules of the story.
 * In plain words: the settings of one tenant, with defaults shown as defaults; a change applies from the moment it is saved to new
 * work only (nothing finished is touched) and is written with who, when, old and new value in the same transaction.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-006; workflows W22, W23; frd FR-154.1, FR-154.2, FR-154.3, FR-154.4; contracts API-TEN-04, API-TEN-09, API-TEN-10, API-TEN-18
 * @story    US-TEN01-006
 * @contract API-TEN-04, API-TEN-09, API-TEN-10, API-TEN-18
 * @ac       AC-TEN-07, AC-SEC-PADM-05-01, AC-SEC-PADM-05-02, AC-SEC-PADM-05-03, AC-SEC-PADM-05-04, AC-SEC-PADM-05-05
 * @owasp   A01 AC-SEC-PADM-05-02
 * @owasp   A03 AC-SEC-PADM-05-03
 * @owasp   A09 AC-SEC-PADM-05-04
 */
export class TenantLevelConfigurationService {
  constructor(
    private readonly tenants: TenantOnboardingRepository,
    private readonly settings: TenantSettingsRepository,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly isolation: IsolationPort,
    private readonly exports: ExportPort,
  ) {}

  /**
   * Get current tenant.
   * In plain words: the caller's own tenant and its settings; the tenant comes from the session, never from the request.
   *
   * @contract API-TEN-09
   * @ac       AC-TEN-07, AC-SEC-PADM-05-02
   * @param   caller - the session of a tenant administrator
   * @returns the tenant row and its effective settings with the source of each value; throws FORBIDDEN, NOT_FOUND
   */
  async getCurrentTenant(caller: Caller): Promise<TenantConfiguration> {
    return this.read(await this.ownTenantId(caller, 'tenant.settings_read'));
  }

  /**
   * Update current tenant.
   * In plain words: change settings of the caller's own tenant; a setting can also be sent back to the platform default.
   *
   * @contract API-TEN-10
   * @ac       AC-TEN-07, AC-SEC-PADM-05-03, AC-SEC-PADM-05-04, AC-SEC-PADM-05-05
   * @param   caller - the session of a tenant administrator
   * @param   input - the settings to change and the names to reset
   * @param   key - the idempotency key, when sent
   * @returns the tenant row and its effective settings; throws FORBIDDEN, VALIDATION_FAILED, TRANSITION_REFUSED
   */
  async updateCurrentTenant(caller: Caller, input: unknown, key?: string): Promise<TenantConfiguration> {
    const tenantId = await this.ownTenantId(caller, 'tenant.settings_changed');
    return this.change(caller, tenantId, input, false, key);
  }

  /**
   * Update tenant.
   * In plain words: a platform administrator changes the settings, or the name, of any tenant.
   *
   * @contract API-TEN-04
   * @ac       AC-TEN-07, AC-SEC-PADM-05-01, AC-SEC-PADM-05-03, AC-SEC-PADM-05-04
   * @param   caller - the session of the platform administrator
   * @param   params - the path with tenant_id
   * @param   input - the settings to change, the names to reset, and optionally the tenant name
   * @param   key - the idempotency key, when sent
   * @returns the tenant row and its effective settings; throws FORBIDDEN, NOT_FOUND, VALIDATION_FAILED
   */
  async updateTenant(caller: Caller, params: unknown, input: unknown, key?: string): Promise<TenantConfiguration> {
    if (caller.role !== PLATFORM_ADMIN) await this.refuse(caller, 'tenant.updated', caller.tenantId);
    const { tenant_id: id } = this.validator.validate(TENANT_FIELD_RULES.idOnly, params) as { tenant_id: string };
    return this.change(caller, id, input, true, key);
  }

  /**
   * Create tenant export.
   * In plain words: ask for an export of the caller's own tenant data; the job is queued and a reference returned.
   *
   * @contract API-TEN-18
   * @ac       AC-TEN-07, AC-SEC-PADM-05-04, AC-SEC-PADM-05-05
   * @param   caller - the session of a tenant administrator
   * @param   input - the scope: settings, documents, audit or all
   * @param   key - the idempotency key, when sent
   * @returns the job reference; throws FORBIDDEN, VALIDATION_FAILED
   */
  async createTenantExport(caller: Caller, input: unknown, key?: string): Promise<JobReference> {
    const tenantId = await this.ownTenantId(caller, 'tenant.export_requested');
    const { scope } = await this.checked(caller, 'tenant.export_requested', tenantId, () => this.validator.validate(EXPORT_FIELD_RULES, input) as { scope: string });
    return this.once(caller, 'export', key, async () => {
      const tenant = await this.tenants.find(tenantId);
      if (!tenant || tenant.status === 'removed') throw new Error('NOT_FOUND');
      const { jobId } = await this.exports.enqueue(tenantId, caller.userId, scope);
      await this.record(caller, 'tenant.export_requested', tenantId, tenantId, 'success', { scope, jobId });
      return { job_id: jobId, status_path: `/api/v1/jobs/${jobId}` };
    });
  }

  private async read(tenantId: string): Promise<TenantConfiguration> {
    const tenant = await this.tenants.find(tenantId);
    if (!tenant) throw new Error('NOT_FOUND');
    return { tenant, settings: effectiveSettings(await this.settings.find(tenantId)) };
  }

  /** The common path of both change calls: check, then find, merge, save and audit in one transaction, once per key. */
  private async change(caller: Caller, tenantId: string, input: unknown, withName: boolean, key: string | undefined): Promise<TenantConfiguration> {
    const patch = await this.checked(caller, 'tenant.settings_changed', tenantId, () => checkSettingsPatch(this.validator, input, withName));
    return this.once(caller, `settings:${tenantId}`, key, () => this.tenants.inTransaction(async (tx) => {
      const tenant = await this.tenants.find(tenantId, tx);
      if (!tenant) throw new Error('NOT_FOUND');
      if (CLOSED.has(tenant.status)) {
        await this.record(caller, 'tenant.settings_changed', tenantId, tenantId, 'refused', { code: 'TRANSITION_REFUSED', status: tenant.status });
        throw new Error('TRANSITION_REFUSED');
      }
      const before = await this.settings.find(tenantId, tx);
      const merged = applySettingsPatch(effectiveSettings(before), patch);
      if (!readable(merged.values.viewer_text_colour, merged.values.viewer_background_colour)) {
        await this.record(caller, 'tenant.settings_changed', tenantId, tenantId, 'refused', { code: 'VALIDATION_FAILED', fields: ['viewer_text_colour', 'viewer_background_colour'] });
        throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'viewer_text_colour', problem: 'is not readable on the background colour (contrast of at least 4.5 to 1 needed)' }] });
      }
      const renamed = patch.name !== undefined && patch.name !== tenant.name;
      if (merged.changes.length === 0 && !renamed) return { tenant, settings: effectiveSettings(before) };
      let saved: SettingsRecord | undefined = before;
      if (merged.changes.length) saved = await this.settings.save(tx, { tenantId, values: merged.values, chosen: merged.chosen, actorId: caller.userId });
      const row = renamed ? await this.tenants.save(tx, { id: tenantId, name: patch.name, actorId: caller.userId }).catch((e: unknown) => { throw repositoryRefusal(e); }) : tenant;
      await this.record(caller, 'tenant.settings_changed', tenantId, tenantId, 'success', { changes: merged.changes, ...(renamed ? { name: { old: tenant.name, new: patch.name } } : {}) });
      return { tenant: row, settings: effectiveSettings(saved) };
    }));
  }

  /** The tenant of an own-tenant call: the session's tenant, after the isolation rule; a platform administrator has none (403). */
  private async ownTenantId(caller: Caller, action: string): Promise<string> {
    if (caller.role === PLATFORM_ADMIN) await this.refuse(caller, action, caller.tenantId);
    return this.isolation.checkFR153_2(caller, undefined);
  }

  private async refuse(caller: Caller, action: string, tenantId: string): Promise<never> {
    await this.record(caller, action, tenantId, undefined, 'refused', { code: 'FORBIDDEN' });
    throw new Error('FORBIDDEN');
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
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
