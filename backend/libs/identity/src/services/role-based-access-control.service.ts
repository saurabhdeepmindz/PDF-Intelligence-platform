/**
 * @file    role-based-access-control.service.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Holds the business rules of users and roles. In plain words: a tenant administrator lists roles and users, makes, changes and deletes custom roles, and gives a user roles; nobody can give a right they do not hold, a tenant keeps at least one Tenant Admin, every change is recorded and a user whose roles change loses all open sessions at once.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/role-based-access-control.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-009
 * @subtask  ST-IDN01-009-BE-02
 */
import type { FieldProblem } from '@pdf/security';
import { MAX_RIGHTS_PER_ROLE, MAX_ROLES_PER_USER, RBAC_FIELD_RULES as Dto, STANDARD_ROLES, TENANT_ADMIN_ROLE_ID, rightProblem, rightsAbove, roleIdProblem } from '../rbac-rules';
import type { RoleBasedAccessControlRepository, RoleRecord, UserPage, UserRecord } from '../repositories/role-based-access-control';
import { RbacContext } from './rbac-context';
import type { Caller, RbacAuditPort, RbacIdempotencyPort, TenantStatusLookup, UserSessionsPort } from './rbac-context';

const DEFAULT_LIMIT = 25;
const same = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && [...a].sort().join() === [...b].sort().join();

/**
 * RoleBasedAccessControlService
 * Holds the business rules of the story.
 * In plain words: roles and the people who hold them, for the caller's own tenant.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-009; workflows none; frd FR-161, FR-162, FR-186.1; contracts API-ACC-01 to API-ACC-07
 * @story    US-IDN01-009
 * @contract API-ACC-01, API-ACC-02, API-ACC-03, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07
 * @ac       AC-IDN-06, AC-IDN-07, AC-IDN-08, AC-SEC-IDN-05
 * @owasp   A01 AC-SEC-PADM-07-01
 * @owasp   A01 AC-SEC-PADM-07-02
 * @owasp   A03 AC-SEC-PADM-07-03
 * @owasp   A09 AC-SEC-PADM-07-04
 * @owasp   A04 AC-SEC-PADM-07-05
 * @owasp   A01 AC-SEC-TADM-07-01
 * @owasp   A01 AC-SEC-TADM-07-02
 * @owasp   A03 AC-SEC-TADM-07-03
 * @owasp   A09 AC-SEC-TADM-07-04
 * @owasp   A04 AC-SEC-TADM-07-05
 * @owasp   A07 AC-SEC-IDN-05
 */
export class RoleBasedAccessControlService {
  private readonly ctx: RbacContext;
  constructor(private readonly repo: RoleBasedAccessControlRepository, tenants: TenantStatusLookup, private readonly sessions: UserSessionsPort,
    validator: ConstructorParameters<typeof RbacContext>[0], audit: RbacAuditPort, idempotency: RbacIdempotencyPort) {
    this.ctx = new RbacContext(validator, audit, idempotency, tenants);
  }

  /** API-ACC-04. The standard roles and the caller's tenant's custom roles. */
  async listRoles(caller: Caller): Promise<RoleRecord[]> {
    const tenantId = await this.ctx.ownTenantId(caller, 'role.listed');
    return this.repo.listRoles(tenantId);
  }

  /** API-ACC-05. A custom role from the list of available rights; never more than the caller holds. */
  async createRole(caller: Caller, input: unknown, key?: string): Promise<RoleRecord> {
    const tenantId = await this.ctx.ownTenantId(caller, 'role.created');
    const body = await this.ctx.checkBody<{ name: string; rights: string[] }>(caller, 'role.created', tenantId, Dto.createRole, input, { rights: { item: rightProblem, min: 1, max: MAX_RIGHTS_PER_ROLE } });
    return this.ctx.once(caller, 'create', key, () => this.repo.inTransaction(async (tx) => {
      await this.ctx.requireOpenTenant(caller, 'role.created', tenantId);
      await this.refuseTooMuch(caller, 'role.created', tenantId, undefined, body.rights);
      await this.refuseTakenName(caller, 'role.created', tenantId, undefined, body.name, tx);
      const saved = await this.repo.saveRole(tx, { tenantId, name: body.name, rights: body.rights, actorId: caller.userId }).catch((e: unknown) => this.named(e));
      await this.ctx.record(caller, 'role.created', tenantId, saved.id, 'success', { name: saved.name, rights: saved.rights });
      return saved;
    }));
  }

  /** API-ACC-06. Rename a custom role or change its rights; holders lose their open sessions at once when the rights change. */
  async updateRole(caller: Caller, params: unknown, input: unknown, key?: string): Promise<RoleRecord> {
    const tenantId = await this.ctx.ownTenantId(caller, 'role.updated');
    const { role_id: id } = await this.ctx.checked(caller, 'role.updated', tenantId, () => this.ctx.validator.validate(Dto.roleId, params) as { role_id: string });
    const body = await this.ctx.checkBody<{ name?: string; rights?: string[] }>(caller, 'role.updated', tenantId, Dto.updateRole, input, { rights: { item: rightProblem, min: 1, max: MAX_RIGHTS_PER_ROLE, optional: true } });
    if (body.name === undefined && body.rights === undefined) await this.ctx.refuse(caller, 'role.updated', tenantId, id, 'VALIDATION_FAILED', [{ field: '(body)', problem: 'name or rights is needed' }]);
    let holders: string[] = [];
    const saved = await this.ctx.once(caller, `change:${id}`, key, () => this.repo.inTransaction(async (tx) => {
      await this.ctx.requireOpenTenant(caller, 'role.updated', tenantId);
      const current = await this.customRole(caller, 'role.updated', tenantId, id, tx);
      if (body.rights) await this.refuseTooMuch(caller, 'role.updated', tenantId, id, body.rights);
      if (body.name !== undefined && body.name.toLowerCase() !== current.name.toLowerCase()) await this.refuseTakenName(caller, 'role.updated', tenantId, id, body.name, tx);
      const rightsChanged = body.rights !== undefined && !same(body.rights, current.rights);
      if ((body.name === undefined || body.name === current.name) && !rightsChanged) return current;
      const next = await this.repo.saveRole(tx, { id, tenantId, name: body.name, rights: body.rights, actorId: caller.userId }).catch((e: unknown) => this.named(e));
      await this.ctx.record(caller, 'role.updated', tenantId, id, 'success', { name: { old: current.name, new: next.name }, rightsChanged });
      if (rightsChanged) holders = await this.repo.usersWithRole(tenantId, id, tx);
      return next;
    }));
    await this.endSessions(tenantId, holders, caller);
    return saved;
  }

  /** API-ACC-07. Delete a custom role; its holders lose it and their open sessions at once. */
  async deleteRole(caller: Caller, params: unknown, key?: string): Promise<void> {
    const tenantId = await this.ctx.ownTenantId(caller, 'role.deleted');
    const { role_id: id } = await this.ctx.checked(caller, 'role.deleted', tenantId, () => this.ctx.validator.validate(Dto.roleId, params) as { role_id: string });
    let holders: string[] = [];
    await this.ctx.once(caller, `removal:${id}`, key, () => this.repo.inTransaction(async (tx) => {
      await this.ctx.requireOpenTenant(caller, 'role.deleted', tenantId);
      const current = await this.customRole(caller, 'role.deleted', tenantId, id, tx);
      holders = await this.repo.removeRole(tx, tenantId, id).catch((e: unknown) => this.named(e));
      await this.ctx.record(caller, 'role.deleted', tenantId, id, 'success', { name: current.name, holders: holders.length });
    }));
    await this.endSessions(tenantId, holders, caller);
  }

  /** API-ACC-01. A page of the tenant's users. */
  async listUsers(caller: Caller, query: unknown): Promise<UserPage> {
    const tenantId = await this.ctx.ownTenantId(caller, 'user.listed');
    const q = await this.ctx.checked(caller, 'user.listed', tenantId, () => this.ctx.validator.validate(Dto.listUsers, query) as { limit?: number; cursor?: string; status?: 'active' | 'disabled' });
    return this.repo.listUsers({ tenantId, limit: q.limit ?? DEFAULT_LIMIT, cursor: q.cursor, status: q.status });
  }

  /** API-ACC-02. One user of the tenant; another tenant's user looks like it does not exist. */
  async getUser(caller: Caller, params: unknown): Promise<UserRecord> {
    const tenantId = await this.ctx.ownTenantId(caller, 'user.read');
    const { user_id: id } = await this.ctx.checked(caller, 'user.read', tenantId, () => this.ctx.validator.validate(Dto.userId, params) as { user_id: string });
    const user = await this.repo.findUser(tenantId, id);
    if (!user) await this.ctx.refuse(caller, 'user.read', tenantId, id, 'USER_NOT_FOUND');
    return user as UserRecord;
  }

  /** API-ACC-03. Replace the roles of a user. */
  async setUserRoles(caller: Caller, params: unknown, input: unknown, key?: string): Promise<UserRecord> {
    const tenantId = await this.ctx.ownTenantId(caller, 'user.roles_set');
    const { user_id: id } = await this.ctx.checked(caller, 'user.roles_set', tenantId, () => this.ctx.validator.validate(Dto.userId, params) as { user_id: string });
    const body = await this.ctx.checkBody<{ role_ids: string[] }>(caller, 'user.roles_set', tenantId, Dto.setUserRoles, input, { role_ids: { item: roleIdProblem, min: 0, max: MAX_ROLES_PER_USER } });
    let changed = false;
    const saved = await this.ctx.once(caller, `roles:${id}`, key, () => this.repo.inTransaction(async (tx) => {
      await this.ctx.requireOpenTenant(caller, 'user.roles_set', tenantId);
      const user = await this.repo.findUser(tenantId, id, tx);
      if (!user) await this.ctx.refuse(caller, 'user.roles_set', tenantId, id, 'USER_NOT_FOUND');
      const wanted = await this.assignable(caller, tenantId, id, body.role_ids, tx);
      if (same(user!.roleIds, body.role_ids)) return user!;
      const losesAdmin = user!.roleIds.includes(TENANT_ADMIN_ROLE_ID) && !body.role_ids.includes(TENANT_ADMIN_ROLE_ID);
      if (losesAdmin && user!.status === 'active' && await this.repo.countActiveHolders(tenantId, TENANT_ADMIN_ROLE_ID, id, tx) === 0) {
        await this.ctx.refuse(caller, 'user.roles_set', tenantId, id, 'VALIDATION_FAILED', [{ field: 'role_ids', problem: 'the tenant must keep at least one Tenant Admin' }]);
      }
      const next = await this.repo.setUserRoles(tx, tenantId, id, wanted.map((r) => r.id), caller.userId).catch((e: unknown) => this.named(e));
      await this.ctx.record(caller, 'user.roles_set', tenantId, id, 'success', { roleIds: { old: user!.roleIds, new: next.roleIds } });
      changed = true;
      return next;
    }));
    if (changed) await this.endSessions(tenantId, [id], caller);
    return saved;
  }

  /** The roles named must exist for this tenant, be tenant-level and hold no right above the caller's. */
  private async assignable(caller: Caller, tenantId: string, userId: string, roleIds: string[], tx: Parameters<RoleBasedAccessControlRepository['findRole']>[2]): Promise<RoleRecord[]> {
    const found = await Promise.all(roleIds.map((r) => this.repo.findRole(tenantId, r, tx)));
    if (found.some((r) => !r || r.scope === 'platform')) await this.ctx.refuse(caller, 'user.roles_set', tenantId, userId, 'VALIDATION_FAILED', [{ field: 'role_ids', problem: 'holds a role that does not exist' }]);
    const roles = found as RoleRecord[];
    const held = await this.heldRights(caller, tenantId, tx);
    const above = rightsAbove(held, roles.flatMap((r) => r.rights));
    if (above.length > 0) await this.ctx.refuse(caller, 'user.roles_set', tenantId, userId, 'VALIDATION_FAILED', [{ field: 'role_ids', problem: 'gives rights you do not hold' }]);
    return roles;
  }

  /** The rights the caller holds: those of the roles on their own user record, or all of them for the tenant administrator of the session. */
  private async heldRights(caller: Caller, tenantId: string, tx?: Parameters<RoleBasedAccessControlRepository['findRole']>[2]): Promise<Set<string>> {
    const me = await this.repo.findUser(tenantId, caller.userId, tx);
    if (!me) return new Set(STANDARD_ROLES.find((r) => r.id === TENANT_ADMIN_ROLE_ID)?.rights);
    const roles = await Promise.all(me.roleIds.map((r) => this.repo.findRole(tenantId, r, tx)));
    return new Set(roles.flatMap((r) => r?.rights ?? []));
  }

  private async refuseTooMuch(caller: Caller, action: string, tenantId: string, targetId: string | undefined, rights: string[]): Promise<void> {
    if (rightsAbove(await this.heldRights(caller, tenantId), rights).length > 0) await this.ctx.refuse(caller, action, tenantId, targetId, 'VALIDATION_FAILED', [{ field: 'rights', problem: 'holds a right you do not hold' }]);
  }

  private async refuseTakenName(caller: Caller, action: string, tenantId: string, targetId: string | undefined, name: string, tx: Parameters<RoleBasedAccessControlRepository['findRole']>[2]): Promise<void> {
    if ((await this.repo.listRoles(tenantId, tx)).some((r) => r.name.toLowerCase() === name.toLowerCase())) await this.ctx.refuse(caller, action, tenantId, targetId, 'VALIDATION_FAILED', [{ field: 'name', problem: 'is already used' }]);
  }

  /** A role the caller may change: custom and of their tenant. A standard role is fixed; another tenant's role does not exist. */
  private async customRole(caller: Caller, action: string, tenantId: string, id: string, tx: Parameters<RoleBasedAccessControlRepository['findRole']>[2]): Promise<RoleRecord> {
    const role = await this.repo.findRole(tenantId, id, tx);
    if (!role) return this.ctx.refuse(caller, action, tenantId, id, 'ROLE_NOT_FOUND');
    if (role.standard) return this.ctx.refuse(caller, action, tenantId, id, 'STANDARD_ROLE_FIXED');
    return role;
  }

  private async endSessions(tenantId: string, userIds: string[], caller: Caller): Promise<void> {
    for (const userId of userIds) await this.sessions.endAll(tenantId, userId, caller.userId);
  }

  private named(e: unknown): never {
    if ((e as Error)?.message === 'ROLE_NAME_TAKEN') throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'name', problem: 'is already used' } as FieldProblem] });
    throw e;
  }
}
