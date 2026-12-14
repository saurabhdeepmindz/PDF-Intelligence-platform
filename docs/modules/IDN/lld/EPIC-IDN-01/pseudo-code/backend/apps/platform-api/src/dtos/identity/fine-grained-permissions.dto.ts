/**
 * @file    fine-grained-permissions.dto.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The shape of the permissions answer. In plain words: one entry per right.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/dtos/identity/fine-grained-permissions.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-IDN01-010
 * @subtask ST-IDN01-010-BE-04
 */

import type { PermissionEntry } from '@pdf/identity';

/**
 * FineGrainedPermissionsDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-ACC-08
 * @story    US-IDN01-010
 */
export class FineGrainedPermissionsDto {
  static toResponse(entries: PermissionEntry[]): Record<string, unknown>[] {
    return entries.map((e) => ({ right: e.right, resource: e.resource, action: e.action, standard_roles: e.standardRoles, can_give: e.canGive }));
  }
}
