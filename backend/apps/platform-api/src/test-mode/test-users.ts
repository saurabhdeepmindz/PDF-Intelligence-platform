/**
 * @file    test-users.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Stand-in people for tests only. In plain words: in test mode a tenant that has no users yet gets three the first time its users are listed (an administrator, a reviewer and a viewer), because people are made by the sign-in story, which does not exist yet.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story   US-IDN01-009
 * @subtask ST-IDN01-009-BE-03
 */

import { STANDARD_ROLES, TENANT_ADMIN_ROLE_ID } from '@pdf/identity';
import type { RoleBasedAccessControlRepository, UserPage } from '@pdf/identity';

const ACTOR = '00000000-0000-4000-8000-0000000000a5';
const SEED: readonly { name: string; email: string; roleId: string }[] = [
  { name: 'Test administrator', email: 'admin@tenant.test', roleId: TENANT_ADMIN_ROLE_ID },
  { name: 'Test reviewer', email: 'reviewer@tenant.test', roleId: STANDARD_ROLES[2].id },
  { name: 'Test viewer', email: 'viewer@tenant.test', roleId: STANDARD_ROLES[4].id },
];

/**
 * TestModeUsers
 * Supports the story.
 * In plain words: wraps the real repository; only built when the environment is `test`.
 *
 * @story    US-IDN01-009
 * @contract none
 * @ac       AC-IDN-06
 */
export class TestModeUsers implements RoleBasedAccessControlRepository {
  private readonly seeded = new Set<string>();
  readonly inTransaction: RoleBasedAccessControlRepository['inTransaction'];
  readonly listRoles: RoleBasedAccessControlRepository['listRoles'];
  readonly findRole: RoleBasedAccessControlRepository['findRole'];
  readonly saveRole: RoleBasedAccessControlRepository['saveRole'];
  readonly removeRole: RoleBasedAccessControlRepository['removeRole'];
  readonly usersWithRole: RoleBasedAccessControlRepository['usersWithRole'];
  readonly findUser: RoleBasedAccessControlRepository['findUser'];
  readonly setUserRoles: RoleBasedAccessControlRepository['setUserRoles'];
  readonly countActiveHolders: RoleBasedAccessControlRepository['countActiveHolders'];
  readonly saveUser: RoleBasedAccessControlRepository['saveUser'];

  constructor(environment: string, private readonly real: RoleBasedAccessControlRepository) {
    if (environment !== 'test') throw new Error('TEST_MODE_FORBIDDEN');
    this.inTransaction = (w) => real.inTransaction(w);
    this.listRoles = (t, tx) => real.listRoles(t, tx);
    this.findRole = (t, id, tx) => real.findRole(t, id, tx);
    this.saveRole = (tx, i) => real.saveRole(tx, i);
    this.removeRole = (tx, t, id) => real.removeRole(tx, t, id);
    this.usersWithRole = (t, r, tx) => real.usersWithRole(t, r, tx);
    this.findUser = (t, id, tx) => real.findUser(t, id, tx);
    this.setUserRoles = (tx, t, u, r, a) => real.setUserRoles(tx, t, u, r, a);
    this.countActiveHolders = (t, r, e, tx) => real.countActiveHolders(t, r, e, tx);
    this.saveUser = (i) => real.saveUser(i);
  }

  async listUsers(o: Parameters<RoleBasedAccessControlRepository['listUsers']>[0]): Promise<UserPage> {
    if (!this.seeded.has(o.tenantId)) {
      this.seeded.add(o.tenantId);
      if ((await this.real.listUsers({ tenantId: o.tenantId, limit: 1 })).items.length === 0) {
        for (const s of SEED) {
          try {
            const u = await this.real.saveUser({ tenantId: o.tenantId, email: s.email, displayName: s.name, actorId: ACTOR });
            await this.real.inTransaction((tx) => this.real.setUserRoles(tx, o.tenantId, u.id, [s.roleId], ACTOR));
          } catch { /* another request seeded it first, or the tenant does not exist: the normal read follows */ }
        }
      }
    }
    return this.real.listUsers(o);
  }
}
