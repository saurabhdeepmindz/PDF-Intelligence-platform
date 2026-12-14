/**
 * @file    data-residency.dto.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Describes the shape of the data the data region contract carries. In plain words: the tenant goes out as in the onboarding contracts, plus the region and what it changes.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/data-residency.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-010
 * @subtask ST-TEN01-010-BE-04
 */

import type { FieldRule } from '@pdf/security';
import { REGION_FIELD_RULES, residencyOf } from '@pdf/tenancy';
import type { TenantRecord } from '@pdf/tenancy';
import { TenantOnboardingDto } from './tenant-onboarding.dto';

type Schema = Readonly<Record<string, FieldRule>>;

/**
 * DataResidencyDto
 * Describes the shape of the data the contract carries.
 * In plain words: the body names one region; the answer is the tenant with a plain description of what its region changes.
 *
 * @contract API-TEN-11
 * @story    US-TEN01-010
 */
export class DataResidencyDto {
  static readonly set: Schema = REGION_FIELD_RULES.set;
  static readonly idOnly: Schema = REGION_FIELD_RULES.idOnly;

  static toResponse(t: TenantRecord): Record<string, unknown> {
    return { ...TenantOnboardingDto.toResponse(t), residency: residencyOf(t.region) };
  }
}
