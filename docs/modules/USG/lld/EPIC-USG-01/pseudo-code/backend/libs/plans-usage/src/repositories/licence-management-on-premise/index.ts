/**
 * @file    index.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * The only door of the licence records. In plain words: other code imports the contract and the database class from here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/licence-management-on-premise/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-008
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-09, API-USG-10
 * @subtask  ST-USG01-008-BE-03
 */


export * from './contract';
export { PrismaLicenceManagementRepository } from './database';
