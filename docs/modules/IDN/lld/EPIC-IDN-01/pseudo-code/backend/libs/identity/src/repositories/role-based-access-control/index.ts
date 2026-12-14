/**
 * @file    index.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Public exports of the user and role repository. In plain words: the only file other code imports from for this repository.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/role-based-access-control/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-009
 * @ac       AC-IDN-06, AC-IDN-07, AC-IDN-08, AC-SEC-PADM-07-02, AC-SEC-PADM-07-03
 * @subtask  ST-IDN01-009-BE-03
 */

export * from './contract';
export { PrismaRoleBasedAccessControlRepository } from './database';
