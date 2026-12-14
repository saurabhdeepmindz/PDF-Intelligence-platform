/**
 * @file    tenant-create-check.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The field check of "create tenant". In plain words: every field of the request is checked by the shared validator, then the
 * region and tier are checked against what the platform offers.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/tenant-create-check.ts
 * @lld-synced    v0.1
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-02
 * @status  built
 */
import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { TenantToSave } from '../repositories/tenant-onboarding';
import { TENANT_FIELD_RULES } from '../tenant-field-rules';
import type { OnboardingSettings } from './tenant-onboarding.types';

export type NewTenantFields = Required<Pick<TenantToSave, 'name' | 'shortCode' | 'isolationTier' | 'region' | 'planId'>>;

/** Returns the accepted fields; throws VALIDATION_FAILED naming each wrong field (AC-SEC-PADM-04-03, N04). */
export function checkCreate(validator: RequestValidator, settings: OnboardingSettings, input: unknown): NewTenantFields {
  const f = validator.validate(TENANT_FIELD_RULES.create, input) as NewTenantFields;
  const problems: FieldProblem[] = [];
  if (!settings.availableRegions.includes(f.region)) problems.push({ field: 'region', problem: 'not available' });
  if (!settings.availableTiers.includes(f.isolationTier)) problems.push({ field: 'isolationTier', problem: 'not available' });
  if (problems.length) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
  return f;
}
