/**
 * @file    index.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Public exports of the application key repository. In plain words: the only file other code imports from for this repository.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/application-authentication/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-007
 * @ac       AC-IDN-01, AC-IDN-02, AC-SEC-LGN-01-01, AC-SEC-LGN-01-02
 * @contract API-ACC-17
 * @subtask  ST-IDN01-007-BE-03
 */

export type { ApplicationKeyRecord, ApplicationKeyToSave, ApplicationKeysRepository } from './contract';
export { PrismaApplicationKeysRepository } from './database';
