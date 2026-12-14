/**
 * @file    sub-tenants-workspaces.controller.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The entry of the workspace calls. In plain words: checks the right to call, hands the request to the rules and answers in the standard shape; it holds no rule of its own.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/sub-tenants-workspaces.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-007
 * @subtask ST-TEN01-007-BE-01
 */

import type { Caller, SubTenantsWorkspacesService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { SubTenantsWorkspacesDto as Dto } from '../../dtos/tenancy/sub-tenants-workspaces.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * SubTenantsWorkspacesController
 * Receives the calls of the story and answers in the standard shape.
 * In plain words: one method per contract; the tenant is the session's, never a value of the request.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-007; workflows W22, W23; frd FR-155.1, FR-155.2, FR-155.3, FR-155.4; contracts API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17
 * @story    US-TEN01-007
 * @contract API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17
 * @ac       AC-TEN-08, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
 */
export class SubTenantsWorkspacesController {
  constructor(private readonly guard: GuardPort, private readonly service: SubTenantsWorkspacesService) {}

  /** GET /api/v1/tenants/current/workspaces (API-TEN-14), right workspace:read. */
  listWorkspaces(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'workspace:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listWorkspaces(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((w) => Dto.toResponse(w)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** POST /api/v1/tenants/current/workspaces (API-TEN-15), right workspace:create. */
  createWorkspace(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'workspace:create', async (who) => ({ status: 201, body: { data: Dto.toResponse(await this.service.createWorkspace(who, call.body, call.idempotencyKey)) } }));
  }

  /** PATCH /api/v1/tenants/current/workspaces/{workspace_id} (API-TEN-16), right workspace:update. */
  updateWorkspace(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'workspace:update', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.updateWorkspace(who, call.params, call.body, call.idempotencyKey)) } }));
  }

  /** DELETE /api/v1/tenants/current/workspaces/{workspace_id} (API-TEN-17), right workspace:delete. */
  deleteWorkspace(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'workspace:delete', async (who) => {
      await this.service.deleteWorkspace(who, call.params, call.idempotencyKey);
      return { status: 204, body: undefined };
    });
  }

  private async run(call: ApiCall, permission: string, act: (who: Caller) => Promise<ApiAnswer>): Promise<ApiAnswer> {
    try {
      const granted = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission })) as Session;
      return await act(granted);
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
