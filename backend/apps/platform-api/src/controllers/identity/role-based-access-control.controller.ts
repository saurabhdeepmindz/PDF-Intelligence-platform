/**
 * @file    role-based-access-control.controller.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The entry of the user and role calls. In plain words: checks the right to call, hands the request to the rules and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/controllers/identity/role-based-access-control.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-IDN01-009
 * @subtask ST-IDN01-009-BE-01
 */

import type { IdentityCaller, RoleBasedAccessControlService } from '@pdf/identity';
import type { Session } from '../../guards/access.guard';
import { RoleBasedAccessControlDto as Dto } from '../../dtos/identity/role-based-access-control.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * RoleBasedAccessControlController
 * Receives the calls of the story and answers in the standard shape.
 * In plain words: one method per contract; the tenant is the session's, never a value of the request.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-009; workflows none; frd FR-161, FR-162; contracts API-ACC-01, API-ACC-02, API-ACC-03, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07
 * @story    US-IDN01-009
 * @contract API-ACC-01, API-ACC-02, API-ACC-03, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07
 * @ac       AC-IDN-06, AC-IDN-07, AC-IDN-08, AC-SEC-PADM-07-01
 */
export class RoleBasedAccessControlController {
  constructor(private readonly guard: GuardPort, private readonly service: RoleBasedAccessControlService) {}

  /** GET /api/v1/access/roles (API-ACC-04), right access:read. */
  listRoles(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'access:read', async (who) => ({ status: 200, body: { data: (await this.service.listRoles(who)).map((r) => Dto.roleToResponse(r)) } }));
  }

  /** POST /api/v1/access/roles (API-ACC-05), right access:manage. */
  createRole(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'access:manage', async (who) => ({ status: 201, body: { data: Dto.roleToResponse(await this.service.createRole(who, call.body, call.idempotencyKey)) } }));
  }

  /** PUT /api/v1/access/roles/{role_id} (API-ACC-06), right access:manage. */
  updateRole(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'access:manage', async (who) => ({ status: 200, body: { data: Dto.roleToResponse(await this.service.updateRole(who, call.params, call.body, call.idempotencyKey)) } }));
  }

  /** DELETE /api/v1/access/roles/{role_id} (API-ACC-07), right access:manage. */
  deleteRole(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'access:manage', async (who) => {
      await this.service.deleteRole(who, call.params, call.idempotencyKey);
      return { status: 204, body: undefined };
    });
  }

  /** GET /api/v1/access/users (API-ACC-01), right access:read. */
  listUsers(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'access:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listUsers(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((u) => Dto.userToResponse(u)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** GET /api/v1/access/users/{user_id} (API-ACC-02), right access:read. */
  getUser(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'access:read', async (who) => ({ status: 200, body: { data: Dto.userToResponse(await this.service.getUser(who, call.params)) } }));
  }

  /** PUT /api/v1/access/users/{user_id}/roles (API-ACC-03), right access:manage. */
  setUserRoles(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'access:manage', async (who) => ({ status: 200, body: { data: Dto.userToResponse(await this.service.setUserRoles(who, call.params, call.body, call.idempotencyKey)) } }));
  }

  private async run(call: ApiCall, permission: string, act: (who: IdentityCaller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
