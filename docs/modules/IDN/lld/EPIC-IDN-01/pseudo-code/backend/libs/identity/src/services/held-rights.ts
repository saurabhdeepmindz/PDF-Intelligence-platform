/**
 * @file    held-rights.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Finds the rights a caller holds. In plain words: the rights of the roles on the caller's own user record, or all rights of a Tenant Admin when the session has no user record yet.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/held-rights.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-009, US-IDN01-010
 * @subtask  ST-IDN01-010-BE-02
 */
import { STANDARD_ROLES, TENANT_ADMIN_ROLE_ID } from '../rbac-rules';
import type { RoleBasedAccessControlRepository } from '../repositories/role-based-access-control';

type Tx = Parameters<RoleBasedAccessControlRepository['findRole']>[2];

/** The rights the caller holds (AC-IDN-07 uses the same answer to stop anyone giving more than they hold). */
export async function heldRightsOf(repo: RoleBasedAccessControlRepository, tenantId: string, userId: string, tx?: Tx): Promise<Set<string>> {
  const me = await repo.findUser(tenantId, userId, tx);
  if (!me) return new Set(STANDARD_ROLES.find((r) => r.id === TENANT_ADMIN_ROLE_ID)?.rights);
  const roles = await Promise.all(me.roleIds.map((r) => repo.findRole(tenantId, r, tx)));
  return new Set(roles.flatMap((r) => r?.rights ?? []));
}
