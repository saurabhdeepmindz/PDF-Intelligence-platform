/**
 * @file    index.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * The only door of the plan records. In plain words: other code imports the contract and the database class from here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/plans-entitlements/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-03
 */


export * from './contract';
export { PrismaPlansEntitlementsRepository } from './database';
