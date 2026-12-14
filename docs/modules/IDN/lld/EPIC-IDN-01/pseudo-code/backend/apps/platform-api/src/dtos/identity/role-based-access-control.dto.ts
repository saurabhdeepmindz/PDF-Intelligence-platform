/**
 * @file    role-based-access-control.dto.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Describes the shape of the data the user and role calls carry. In plain words: what a role and a user look like in an answer; a user answer never carries a secret.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/dtos/identity/role-based-access-control.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-IDN01-009
 * @subtask ST-IDN01-009-BE-04
 */

import type { RoleRecord, UserRecord } from '@pdf/identity';

/**
 * RoleBasedAccessControlDto
 * Describes the shape of the data the contract carries.
 * In plain words: one answer shape for a role and one for a user.
 *
 * @contract API-ACC-01, API-ACC-02, API-ACC-03, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07
 * @story    US-IDN01-009
 */
export class RoleBasedAccessControlDto {
  static roleToResponse(r: RoleRecord): Record<string, unknown> {
    return { id: r.id, name: r.name, standard: r.standard, scope: r.scope, rights: r.rights, created_at: r.createdAt.toISOString(), updated_at: r.updatedAt.toISOString() };
  }

  static userToResponse(u: UserRecord): Record<string, unknown> {
    return { id: u.id, email: u.email, display_name: u.displayName ?? null, status: u.status, role_ids: u.roleIds, last_sign_in_at: u.lastSignInAt?.toISOString() ?? null, created_at: u.createdAt.toISOString() };
  }
}
