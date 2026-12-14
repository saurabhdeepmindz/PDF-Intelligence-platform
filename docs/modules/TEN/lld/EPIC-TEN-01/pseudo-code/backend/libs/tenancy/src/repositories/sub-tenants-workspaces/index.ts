/**
 * @file    index.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The public door of the workspace records. In plain words: other code reaches the workspace store only through this file.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/repositories/sub-tenants-workspaces/index.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-007
 * @subtask ST-TEN01-007-BE-03
 */

export * from './contract';
export { PrismaSubTenantsWorkspacesRepository } from './database';
