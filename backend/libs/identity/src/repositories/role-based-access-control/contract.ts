/**
 * @file    contract.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The contract of the user and role records. In plain words: what the user and role calls need to read and write, always inside one tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/role-based-access-control/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-009
 * @ac       AC-IDN-06, AC-IDN-07, AC-IDN-08, AC-SEC-IDN-05, AC-SEC-PADM-07-01, AC-SEC-PADM-07-02, AC-SEC-PADM-07-03, AC-SEC-PADM-07-04
 * @contract API-ACC-01, API-ACC-02, API-ACC-03, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07
 * @subtask  ST-IDN01-009-BE-03
 */

/** A handle on one open database transaction; only the repository looks inside it. */
export interface IdentityTx { readonly kind: 'identity-tx' }

export interface RoleRecord { id: string; tenantId?: string; name: string; standard: boolean; scope: 'platform' | 'tenant'; rights: string[]; createdAt: Date; updatedAt: Date }
export interface RoleToSave { id?: string; tenantId: string; name?: string; rights?: string[]; actorId: string }
export interface UserRecord {
  id: string; tenantId: string; email: string; displayName?: string; status: 'active' | 'disabled';
  roleIds: string[]; lastSignInAt?: Date; createdAt: Date;
}
export interface UserToSave { tenantId: string; email: string; displayName?: string; identitySubject?: string; status?: 'active' | 'disabled'; actorId: string }
export interface UserListOptions { tenantId: string; limit: number; cursor?: string; status?: 'active' | 'disabled' }
export interface UserPage { items: UserRecord[]; nextCursor?: string }

export interface RoleBasedAccessControlRepository {
  inTransaction<T>(work: (tx: IdentityTx) => Promise<T>): Promise<T>;
  /** The standard roles and this tenant's custom roles, standard first. */
  listRoles(tenantId: string, tx?: IdentityTx): Promise<RoleRecord[]>;
  /** One role the tenant can see (standard, or custom of this tenant); undefined otherwise. */
  findRole(tenantId: string, id: string, tx?: IdentityTx): Promise<RoleRecord | undefined>;
  /** Make or change a custom role; throws ROLE_NAME_TAKEN or ROLE_NOT_FOUND. */
  saveRole(tx: IdentityTx, input: RoleToSave): Promise<RoleRecord>;
  /** Delete a custom role of this tenant and return the ids of the users who held it; throws ROLE_NOT_FOUND. */
  removeRole(tx: IdentityTx, tenantId: string, id: string): Promise<string[]>;
  /** Ids of this tenant's users who hold the role. */
  usersWithRole(tenantId: string, roleId: string, tx?: IdentityTx): Promise<string[]>;
  findUser(tenantId: string, id: string, tx?: IdentityTx): Promise<UserRecord | undefined>;
  listUsers(options: UserListOptions): Promise<UserPage>;
  /** Replace the roles of one user of this tenant; throws USER_NOT_FOUND. */
  setUserRoles(tx: IdentityTx, tenantId: string, userId: string, roleIds: string[], actorId: string): Promise<UserRecord>;
  /** How many active users of this tenant hold the role, not counting `exceptUserId`. */
  countActiveHolders(tenantId: string, roleId: string, exceptUserId: string, tx?: IdentityTx): Promise<number>;
  /** Make a user (used by the sign-in story and the tests). */
  saveUser(input: UserToSave): Promise<UserRecord>;
}
