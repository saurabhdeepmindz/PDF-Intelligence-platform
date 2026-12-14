/**
 * @file    index.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The only door to the secure links repository. In plain words: other code imports from here, never from the files inside.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/secure-links/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-013
 * @ac       AC-IDN-18
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-03
 */

export * from './contract';
export { PrismaSecureLinksRepository } from './database';
