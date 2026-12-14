/**
 * @file    isolation-tier-rules.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The isolation tiers, what each changes, and the field rules of the tier call. In plain words: which tiers exist and what each one means for a tenant (FR-156.1, FR-156.2). {blue}The descriptions are our wording; the owner to confirm.{/blue}
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/isolation-tier-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-008
 * @subtask ST-TEN01-008-BE-04
 */

import type { FieldRule } from '@pdf/security';
import type { IsolationTier } from './repositories/tenant-onboarding';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const ISOLATION_TIERS: readonly IsolationTier[] = ['shared', 'dedicated_db', 'dedicated_deployment'];

/** What each tier changes. Every feature behaves the same in every tier; only the level of separation differs (FR-156.4). */
export const TIER_DESCRIPTIONS: Readonly<Record<IsolationTier, string>> = {
  shared: 'The tenant shares the platform database and services with other tenants; rows are kept apart by the tenant identifier.',
  dedicated_db: 'The tenant has its own database; the application services are shared with other tenants.',
  dedicated_deployment: 'The tenant has its own database and its own set of application services.',
};

export const ISOLATION_TIER_FIELD_RULES: { set: Readonly<Record<string, FieldRule>>; idOnly: Readonly<Record<string, FieldRule>> } = {
  /** API-TEN-12 body. */
  set: { isolation_tier: { type: 'enum', values: ISOLATION_TIERS } },
  /** API-TEN-12 path. */
  idOnly: { tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
};
