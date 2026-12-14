/**
 * @file    fine-grained-permissions.service.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Lists the rights that can be given. In plain words: an administrator sees every right of the platform, which standard roles carry it and whether they may give it themselves (nobody can give a right they do not hold).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/fine-grained-permissions.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-010
 * @subtask  ST-IDN01-010-BE-02
 */
import { RIGHTS_CATALOGUE, STANDARD_ROLES } from '../rbac-rules';
import type { RoleBasedAccessControlRepository } from '../repositories/role-based-access-control';
import { heldRightsOf } from './held-rights';
import type { Caller, RbacAuditPort, TenantStatusLookup } from './rbac-context';
import { RbacContext } from './rbac-context';

export interface PermissionEntry { right: string; resource: string; action: string; standardRoles: string[]; canGive: boolean }

/**
 * FineGrainedPermissionsService
 * Holds the business rules of the story.
 * In plain words: the list of rights, for the caller's own tenant.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-010; workflows none; frd FR-162; contracts API-ACC-08
 * @story    US-IDN01-010
 * @contract API-ACC-08
 * @ac       AC-IDN-12, AC-SEC-IDN-01
 * @owasp   A01 AC-SEC-IDN-01
 */
export class FineGrainedPermissionsService {
  private readonly ctx: RbacContext;
  constructor(private readonly repo: RoleBasedAccessControlRepository, tenants: TenantStatusLookup, ctxParts: ConstructorParameters<typeof RbacContext>[0], audit: RbacAuditPort) {
    this.ctx = new RbacContext(ctxParts, audit, { intercept: (_t, _k, run) => run() }, tenants);
  }

  /** API-ACC-08. Every right, the standard roles that carry it, and whether the caller holds it and so may give it. */
  async listPermissions(caller: Caller): Promise<PermissionEntry[]> {
    const tenantId = await this.ctx.ownTenantId(caller, 'permission.listed');
    const held = await heldRightsOf(this.repo, tenantId, caller.userId);
    return RIGHTS_CATALOGUE.map((right) => {
      const [resource, action] = right.split(':');
      return { right, resource, action, standardRoles: STANDARD_ROLES.filter((r) => r.scope === 'tenant' && r.rights.includes(right)).map((r) => r.name), canGive: held.has(right) };
    });
  }
}
