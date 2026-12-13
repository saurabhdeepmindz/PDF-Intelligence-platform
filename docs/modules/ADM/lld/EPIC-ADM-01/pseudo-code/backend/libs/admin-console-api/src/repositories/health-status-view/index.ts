/**
 * @file    index.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @lld-file      docs/modules/ADM/lld/EPIC-ADM-01/LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @pseudo-source docs/modules/ADM/lld/EPIC-ADM-01/pseudo-code/backend/libs/admin-console-api/src/repositories/health-status-view/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-ADM01-009
 * @subtask ST-ADM01-009-BE-03
 */

export * from './contract';
export * from './database';
