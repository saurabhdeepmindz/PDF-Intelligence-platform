/**
 * @file    index.ts
 * @module  EPIC-NOT-01 Notifications, events, e-mail and webhooks
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-NOT-01-notifications-and-webhooks-v0.1.md
 * @lld-file      docs/modules/NOT/lld/EPIC-NOT-01/LLD-EPIC-NOT-01-notifications-and-webhooks-v0.1.md
 * @pseudo-source docs/modules/NOT/lld/EPIC-NOT-01/pseudo-code/backend/libs/messaging/src/repositories/user-preferences/index.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-NOT01-006
 * @subtask ST-NOT01-006-BE-03
 */

export * from './contract';
export * from './database';
