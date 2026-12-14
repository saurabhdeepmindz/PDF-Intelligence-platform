/**
 * @file    tenant-onboarding.dto.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/tenant-onboarding.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-04
 */

import type { FieldRule } from '@pdf/security';
import { TENANT_FIELD_RULES } from '@pdf/tenancy';
import type { TenantRecord } from '@pdf/tenancy';

type Schema = Readonly<Record<string, FieldRule>>;

/**
 * TenantOnboardingDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-004; workflows W22, W23; frd FR-152.1, FR-152.2, FR-152.3, FR-152.4; contracts API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-05, API-TEN-06, API-TEN-07, API-TEN-08
 * @story    US-TEN01-004
 * @contract API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-05, API-TEN-06, API-TEN-07, API-TEN-08
 * @ac       AC-TEN-01, AC-TEN-02, AC-SEC-PADM-04-01, AC-SEC-PADM-04-02, AC-SEC-PADM-04-03, AC-SEC-PADM-04-04, AC-SEC-PADM-04-05, AC-SEC-PADM-04-06, AC-SEC-PADM-04-07
 */
export class TenantOnboardingDto {
  static readonly create: Schema = TENANT_FIELD_RULES.create;
  static readonly list: Schema = TENANT_FIELD_RULES.list;
  static readonly idOnly: Schema = TENANT_FIELD_RULES.idOnly;
  static readonly reason: Schema = TENANT_FIELD_RULES.reason;

  /** Contract names for one tenant; nothing internal (creator, previous state) leaves the server. */
  static toResponse(t: TenantRecord): Record<string, unknown> {
    return {
      id: t.id, name: t.name, short_code: t.shortCode, status: t.status, isolation_tier: t.isolationTier, region: t.region, plan_id: t.planId,
      deletion_due_at: t.deletionDueAt?.toISOString() ?? null, created_at: t.createdAt.toISOString(), updated_at: t.updatedAt.toISOString(),
    };
  }
}
