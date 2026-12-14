/**
 * @file    in-memory-rbac.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Test stand-ins for the user and role records and the session-end port. In plain words: they behave like the real ones in memory (a failed transaction undoes its writes) so the rules can be tested without a database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-IDN01-009
 * @subtask  ST-IDN01-009-BE-02
 */

import { STANDARD_ROLES } from '../rbac-rules';
import type { IdentityTx, RoleBasedAccessControlRepository, RoleRecord, RoleToSave, UserListOptions, UserPage, UserRecord, UserToSave } from '../repositories/role-based-access-control';
import type { UserSessionsPort } from '../services/rbac-context';

export class InMemoryRbacRepository implements RoleBasedAccessControlRepository {
  roles = new Map<string, RoleRecord>();
  users = new Map<string, UserRecord>();
  private n = 0;
  constructor() {
    for (const r of STANDARD_ROLES) this.roles.set(r.id, { id: r.id, name: r.name, standard: true, scope: r.scope, rights: [...r.rights], createdAt: new Date(0), updatedAt: new Date(0) });
  }

  async inTransaction<T>(work: (tx: IdentityTx) => Promise<T>): Promise<T> {
    const roles = new Map([...this.roles].map(([k, v]) => [k, { ...v, rights: [...v.rights] }]));
    const users = new Map([...this.users].map(([k, v]) => [k, { ...v, roleIds: [...v.roleIds] }]));
    try { return await work({ kind: 'identity-tx' }); } catch (e) { this.roles = roles; this.users = users; throw e; }
  }
  async listRoles(tenantId: string): Promise<RoleRecord[]> {
    return [...this.roles.values()].filter((r) => !r.tenantId || r.tenantId === tenantId).sort((a, b) => Number(b.standard) - Number(a.standard));
  }
  async findRole(tenantId: string, id: string): Promise<RoleRecord | undefined> {
    const r = this.roles.get(id);
    return r && (!r.tenantId || r.tenantId === tenantId) ? r : undefined;
  }
  async saveRole(_tx: IdentityTx, i: RoleToSave): Promise<RoleRecord> {
    const lower = (i.name ?? '').toLowerCase();
    if (i.name && [...this.roles.values()].some((r) => r.id !== i.id && r.name.toLowerCase() === lower && (!r.tenantId || r.tenantId === i.tenantId))) throw new Error('ROLE_NAME_TAKEN');
    if (!i.id) {
      this.n += 1;
      const rec: RoleRecord = { id: `00000000-0000-4000-8000-0000000002${String(this.n).padStart(2, '0')}`, tenantId: i.tenantId, name: i.name as string, standard: false, scope: 'tenant', rights: i.rights as string[], createdAt: new Date(), updatedAt: new Date() };
      this.roles.set(rec.id, rec);
      return rec;
    }
    const cur = this.roles.get(i.id);
    if (!cur || cur.standard || cur.tenantId !== i.tenantId) throw new Error('ROLE_NOT_FOUND');
    const next = { ...cur, ...(i.name !== undefined ? { name: i.name } : {}), ...(i.rights !== undefined ? { rights: i.rights } : {}), updatedAt: new Date() };
    this.roles.set(i.id, next);
    return next;
  }
  async removeRole(_tx: IdentityTx, tenantId: string, id: string): Promise<string[]> {
    const cur = this.roles.get(id);
    if (!cur || cur.standard || cur.tenantId !== tenantId) throw new Error('ROLE_NOT_FOUND');
    const holders = [...this.users.values()].filter((u) => u.roleIds.includes(id)).map((u) => u.id);
    for (const u of this.users.values()) u.roleIds = u.roleIds.filter((r) => r !== id);
    this.roles.delete(id);
    return holders;
  }
  async usersWithRole(tenantId: string, roleId: string): Promise<string[]> {
    return [...this.users.values()].filter((u) => u.tenantId === tenantId && u.roleIds.includes(roleId)).map((u) => u.id);
  }
  async findUser(tenantId: string, id: string): Promise<UserRecord | undefined> {
    const u = this.users.get(id);
    return u && u.tenantId === tenantId ? { ...u, roleIds: [...u.roleIds] } : undefined;
  }
  async listUsers(o: UserListOptions): Promise<UserPage> {
    const all = [...this.users.values()].filter((u) => u.tenantId === o.tenantId && (!o.status || u.status === o.status));
    const start = o.cursor ? all.findIndex((u) => u.id === Buffer.from(o.cursor as string, 'base64url').toString('utf8')) + 1 : 0;
    const items = all.slice(start, start + o.limit);
    return { items, nextCursor: start + o.limit < all.length ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async setUserRoles(_tx: IdentityTx, tenantId: string, userId: string, roleIds: string[], _actorId?: string): Promise<UserRecord> {
    const u = this.users.get(userId);
    if (!u || u.tenantId !== tenantId) throw new Error('USER_NOT_FOUND');
    u.roleIds = [...roleIds].sort();
    return { ...u, roleIds: [...u.roleIds] };
  }
  async countActiveHolders(tenantId: string, roleId: string, exceptUserId: string): Promise<number> {
    return [...this.users.values()].filter((u) => u.tenantId === tenantId && u.id !== exceptUserId && u.status === 'active' && u.roleIds.includes(roleId)).length;
  }
  async saveUser(i: UserToSave): Promise<UserRecord> {
    this.n += 1;
    const u: UserRecord = { id: `00000000-0000-4000-8000-0000000003${String(this.n).padStart(2, '0')}`, tenantId: i.tenantId, email: i.email, displayName: i.displayName, status: i.status ?? 'active', roleIds: [], createdAt: new Date() };
    this.users.set(u.id, u);
    return u;
  }
}

export class InMemoryUserSessions implements UserSessionsPort {
  readonly ended: { tenantId: string; userId: string; actorId: string }[] = [];
  async endAll(tenantId: string, userId: string, actorId: string): Promise<void> { this.ended.push({ tenantId, userId, actorId }); }
}
