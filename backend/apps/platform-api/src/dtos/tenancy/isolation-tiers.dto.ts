/**
 * @file    isolation-tiers.dto.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Describes the shape of the data the isolation tier contract carries. In plain words: the tenant goes out as in the onboarding contracts, plus the tier and what it changes.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/isolation-tiers.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-008
 * @subtask ST-TEN01-008-BE-04
 */

import type { FieldRule } from '@pdf/security';
import { ISOLATION_TIER_FIELD_RULES, TIER_DESCRIPTIONS } from '@pdf/tenancy';
import type { TenantRecord } from '@pdf/tenancy';
import { TenantOnboardingDto } from './tenant-onboarding.dto';

type Schema = Readonly<Record<string, FieldRule>>;

/**
 * IsolationTiersDto
 * Describes the shape of the data the contract carries.
 * In plain words: the body names one tier; the answer is the tenant with a plain description of what its tier changes.
 *
 * @contract API-TEN-12
 * @story    US-TEN01-008
 */
export class IsolationTiersDto {
  static readonly set: Schema = ISOLATION_TIER_FIELD_RULES.set;
  static readonly idOnly: Schema = ISOLATION_TIER_FIELD_RULES.idOnly;

  static toResponse(t: TenantRecord): Record<string, unknown> {
    return { ...TenantOnboardingDto.toResponse(t), isolation_tier_description: TIER_DESCRIPTIONS[t.isolationTier] };
  }
}
