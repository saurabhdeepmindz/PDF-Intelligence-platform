/**
 * @file    index.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/repositories/tenant-onboarding/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-03
 */

export * from './contract';
export { PrismaTenantOnboardingRepository } from './database';
