/**
 * @file    current-user.service.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Answers who the caller is. In plain words: the session, the roles and the rights of the signed-in person; a platform administrator has no tenant roles.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/current-user.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-01
 * @contract API-ACC-18
 * @subtask  ST-IDN01-008-BE-02
 */

import { TENANT_ADMIN_ROLE_ID } from '../rbac-rules';
import { PLATFORM_ADMIN } from './rbac-context';
import type { Caller } from './rbac-context';
import type { RoleBasedAccessControlRepository } from '../repositories/role-based-access-control';

export interface CurrentUser { userId: string; tenantId?: string; role: string; email?: string; displayName?: string; roles: { id: string; name: string }[]; rights: string[] }

/**
 * CurrentUserService
 * In plain words: reads the caller's own record; never another person's.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-008; workflows none; frd FR-160; contracts API-ACC-18
 * @story    US-IDN01-008
 * @contract API-ACC-18
 * @ac       AC-SEC-PADM-08-01
 */
export class CurrentUserService {
  constructor(private readonly repo: RoleBasedAccessControlRepository) {}

  /** API-ACC-18. A platform administrator belongs to no tenant and holds no tenant role. A session with no user record yet is treated as the Tenant Admin, as in the rights check of access control. */
  async whoAmI(caller: Caller): Promise<CurrentUser> {
    if (caller.role === PLATFORM_ADMIN) return { userId: caller.userId, role: caller.role, roles: [], rights: [] };
    const user = await this.repo.findUser(caller.tenantId, caller.userId);
    const roleIds = user ? user.roleIds : [TENANT_ADMIN_ROLE_ID];
    const roles = (await Promise.all(roleIds.map((r) => this.repo.findRole(caller.tenantId, r)))).flatMap((r) => (r ? [r] : []));
    return {
      userId: caller.userId, tenantId: caller.tenantId, role: caller.role, email: user?.email, displayName: user?.displayName,
      roles: roles.map((r) => ({ id: r.id, name: r.name })), rights: [...new Set(roles.flatMap((r) => r.rights))].sort(),
    };
  }
}
