/**
 * @file    index.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Public exports of the processing analytics store.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/libs/audit-analytics/src/repositories/processing-analytics/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AUD01-005
 * @ac       AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
 * @contract API-AUD-03
 * @subtask  ST-AUD01-005-BE-03
 */


export * from './contract';
export { PrismaProcessingAnalyticsRepository } from './database';
