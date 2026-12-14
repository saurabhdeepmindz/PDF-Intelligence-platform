/**
 * @file    tenant-onboarding.types.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The ports, settings and life-cycle table of the tenant onboarding service. In plain words: the small interfaces the service
 * needs from the rest of the platform, and the table of allowed steps between tenant states.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/tenant-onboarding.types.ts
 * @lld-synced    v0.1
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-02
 * @status  built
 */
import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { IsolationTier, TenantStatus, TenantToSave } from '../repositories/tenant-onboarding';

/** Who is calling: the session the access guard returned. */
export interface Caller { userId: string; tenantId: string; role: string }
/** The audit writer (library door of audit-analytics); only `write` is used. */
export interface AuditPort { write(entry: AuditEntryInput): Promise<void> }
/** The idempotency interceptor of the platform API; only `intercept` is used. */
export interface IdempotencyPort { intercept<T>(tenantId: string, key: string | undefined, run: () => Promise<T>): Promise<T> }
/** The data isolation rules (DataIsolationRules.checkFR153_2): the tenant a request is tied to; throws CROSS_TENANT_REFUSED and records the attempt. */
export interface IsolationPort { checkFR153_2(caller: Caller, requestedTenantId: string | undefined): Promise<string> }
export interface ExportPort { enqueue(tenantId: string, requestedBy: string, scope: string): Promise<{ jobId: string }> }
/** The key service: keeps key material outside the platform database and hands back a reference. Withdrawing an unknown reference is not an error. */
export interface KeyServicePort {
  store(tenantId: string, purpose: 'data' | 'provider', material: string): Promise<{ keyRef: string }>;
  withdraw(keyRef: string): Promise<void>;
}
export interface OnboardingSettings {
  availableRegions: readonly string[];
  availableTiers: readonly IsolationTier[];
  /** Days between "delete" and removal. {blue}30 is suggested; KCHSL to confirm (HLD C-27).{/blue} */
  deletionWaitDays: number;
}
export interface JobReference { job_id: string; status_path: string }
/** What one life-cycle call decides: the audit action, the state to move to and the fields to change. */
export interface Plan { action: string; to: TenantStatus; patch: Partial<TenantToSave> }

/** The role of a platform administrator (sees all tenants) and the page size when the caller names none. */
export const PLATFORM_ADMIN = 'A3';
export const DEFAULT_LIMIT = 25;

/** Life cycle of HLD section 18.2: for each state, the states it may move to. */
export const TENANT_TRANSITIONS: Readonly<Record<string, readonly TenantStatus[]>> = {
  onboarding: ['active', 'suspended', 'deleting'],
  active: ['suspended', 'deleting'],
  suspended: ['active', 'onboarding', 'deleting'],
  deleting: ['onboarding', 'active', 'suspended', 'removed'],
  removed: [],
};
