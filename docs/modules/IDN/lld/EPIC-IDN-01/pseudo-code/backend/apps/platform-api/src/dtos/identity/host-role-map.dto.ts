/**
 * @file    host-role-map.dto.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The shape of the host role map answer. In plain words: a list of host role and the platform role ids it gives.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/dtos/identity/host-role-map.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-IDN01-011
 * @subtask ST-IDN01-011-BE-04
 */

import type { HostRoleEntry } from '@pdf/identity';

/**
 * HostRoleMapDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-ACC-13, API-ACC-14
 * @story    US-IDN01-011
 */
export class HostRoleMapDto {
  static toResponse(entries: HostRoleEntry[]): Record<string, unknown> {
    return { entries: entries.map((e) => ({ host_role: e.hostRole, role_ids: e.roleIds })) };
  }
}
