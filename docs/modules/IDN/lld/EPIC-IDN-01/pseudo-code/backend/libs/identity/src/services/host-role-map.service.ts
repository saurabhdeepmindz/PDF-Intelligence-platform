/**
 * @file    host-role-map.service.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Holds the business rules of the host role map. In plain words: a tenant administrator reads and replaces how the roles of the consuming application map to platform roles; nobody maps a role carrying rights they do not hold; a host role with no mapping gives no rights and is recorded when a person signs in with it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/host-role-map.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-011
 * @subtask  ST-IDN01-011-BE-02
 */
import { RBAC_FIELD_RULES } from '../rbac-rules';
import { MAX_HOST_ENTRIES, MAX_HOST_ROLES_ON_SIGN_IN, entryProblem, hostRoleProblem, repeatsHostRole, resolveHostRoles } from '../host-role-map-rules';
import type { HostRoleEntry } from '../host-role-map-rules';
import type { HostRoleMapRepository } from '../repositories/host-role-map';
import type { RoleBasedAccessControlRepository } from '../repositories/role-based-access-control';
import { heldRightsOf } from './held-rights';
import { RbacContext } from './rbac-context';
import type { Caller, RbacAuditPort, RbacIdempotencyPort, TenantStatusLookup } from './rbac-context';

const same = (a: HostRoleEntry[], b: HostRoleEntry[]): boolean => JSON.stringify(a) === JSON.stringify(b);

/**
 * HostRoleMapService
 * Holds the business rules of the story.
 * In plain words: the map of host roles to platform roles, for the caller's own tenant.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-011; workflows none; frd FR-163; contracts API-ACC-13, API-ACC-14
 * @story    US-IDN01-011
 * @contract API-ACC-13, API-ACC-14
 * @ac       AC-IDN-13, AC-IDN-14, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @owasp   A01 AC-SEC-IDN-01
 * @owasp   A03 AC-SEC-IDN-02
 * @owasp   A09 AC-SEC-IDN-04
 */
export class HostRoleMapService {
  private readonly ctx: RbacContext;
  constructor(private readonly map: HostRoleMapRepository, private readonly roles: RoleBasedAccessControlRepository, tenants: TenantStatusLookup,
    validator: ConstructorParameters<typeof RbacContext>[0], audit: RbacAuditPort, idempotency: RbacIdempotencyPort) {
    this.ctx = new RbacContext(validator, audit, idempotency, tenants);
  }

  /** API-ACC-13. The map of the caller's own tenant (empty when none is set). */
  async getMap(caller: Caller): Promise<HostRoleEntry[]> {
    const tenantId = await this.ctx.ownTenantId(caller, 'host_role_map.read');
    return this.map.read(tenantId);
  }

  /** API-ACC-14. Replace the whole map: every row is written or none. */
  async setMap(caller: Caller, input: unknown, key?: string): Promise<HostRoleEntry[]> {
    const tenantId = await this.ctx.ownTenantId(caller, 'host_role_map.changed');
    const body = await this.ctx.checkBody<{ entries: { host_role: string; role_ids: string[] }[] }>(caller, 'host_role_map.changed', tenantId, RBAC_FIELD_RULES.setUserRoles, input,
      { entries: { item: entryProblem, min: 0, max: MAX_HOST_ENTRIES } });
    if (repeatsHostRole(body.entries)) await this.ctx.refuse(caller, 'host_role_map.changed', tenantId, undefined, 'VALIDATION_FAILED', [{ field: 'entries', problem: 'names the same host role twice' }]);
    const wanted = body.entries.map((e) => ({ hostRole: e.host_role, roleIds: [...e.role_ids].sort() })).sort((a, b) => (a.hostRole < b.hostRole ? -1 : 1));
    return this.ctx.once(caller, 'hostmap', key, () => this.map.inTransaction(async (tx) => {
      await this.ctx.requireOpenTenant(caller, 'host_role_map.changed', tenantId);
      await this.refuseUnusableRoles(caller, tenantId, wanted.flatMap((e) => e.roleIds));
      const before = await this.map.read(tenantId, tx);
      if (same(before, wanted)) return before;
      const saved = await this.map.replace(tx, tenantId, wanted, caller.userId);
      await this.ctx.record(caller, 'host_role_map.changed', tenantId, undefined, 'success', { entries: { old: before.length, new: saved.length } });
      return saved;
    }));
  }

  /**
   * For the sign-in story: the platform roles for the host roles a person arrives with, using the map as it stands now.
   * A host role with no mapping gives nothing and is recorded (host role names only, never a secret).
   */
  async resolve(tenantId: string, userId: string, hostRoles: unknown): Promise<{ roleIds: string[]; unmapped: string[] }> {
    const list = Array.isArray(hostRoles) ? hostRoles : [];
    if (list.length > MAX_HOST_ROLES_ON_SIGN_IN || list.some((h) => hostRoleProblem(h))) throw new Error('VALIDATION_FAILED');
    const out = resolveHostRoles(await this.map.read(tenantId), list as string[]);
    const live = (await Promise.all(out.roleIds.map((r) => this.roles.findRole(tenantId, r)))).filter((r) => r && r.scope === 'tenant').map((r) => r!.id);
    if (out.unmapped.length > 0) await this.ctx.record({ userId, tenantId, sessionId: 'sign-in', role: 'A4' }, 'host_role.unmapped', tenantId, userId, 'success', { unmapped: out.unmapped });
    return { roleIds: live, unmapped: out.unmapped };
  }

  /** Each role must exist for this tenant, be tenant-level and carry no right above the caller's (AC-IDN-07). */
  private async refuseUnusableRoles(caller: Caller, tenantId: string, roleIds: string[]): Promise<void> {
    const ids = [...new Set(roleIds)];
    const found = await Promise.all(ids.map((r) => this.roles.findRole(tenantId, r)));
    if (found.some((r) => !r || r.scope === 'platform')) await this.ctx.refuse(caller, 'host_role_map.changed', tenantId, undefined, 'VALIDATION_FAILED', [{ field: 'entries', problem: 'holds a role that does not exist' }]);
    const held = await heldRightsOf(this.roles, tenantId, caller.userId);
    if ((found as NonNullable<(typeof found)[number]>[]).some((r) => r.rights.some((x) => !held.has(x)))) {
      await this.ctx.refuse(caller, 'host_role_map.changed', tenantId, undefined, 'VALIDATION_FAILED', [{ field: 'entries', problem: 'gives rights you do not hold' }]);
    }
  }
}
