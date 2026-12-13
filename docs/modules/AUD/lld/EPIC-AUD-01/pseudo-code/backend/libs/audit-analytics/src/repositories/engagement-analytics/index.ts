/**
 * @file    index.ts
 * @module  EPIC-AUD-01 Audit trail, analytics and operational exports
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/libs/audit-analytics/src/repositories/engagement-analytics/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-AUD01-007
 * @subtask ST-AUD01-007-BE-03
 */

export * from './contract';
export * from './database';
