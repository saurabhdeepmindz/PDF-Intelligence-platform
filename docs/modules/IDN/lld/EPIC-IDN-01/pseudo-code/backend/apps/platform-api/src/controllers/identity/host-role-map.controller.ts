/**
 * @file    host-role-map.controller.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The entry of the host role map calls. In plain words: checks the right to call, hands the request to the rules and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/controllers/identity/host-role-map.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-IDN01-011
 * @subtask ST-IDN01-011-BE-01
 */

import type { HostRoleMapService, IdentityCaller } from '@pdf/identity';
import type { Session } from '../../guards/access.guard';
import { HostRoleMapDto as Dto } from '../../dtos/identity/host-role-map.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * HostRoleMapController
 * Receives the calls of the story and answers in the standard shape.
 * In plain words: one method per contract; the tenant is the session's, never a value of the request.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-011; workflows none; frd FR-163; contracts API-ACC-13, API-ACC-14
 * @story    US-IDN01-011
 * @contract API-ACC-13, API-ACC-14
 * @ac       AC-IDN-13, AC-IDN-14, AC-SEC-IDN-01
 */
export class HostRoleMapController {
  constructor(private readonly guard: GuardPort, private readonly service: HostRoleMapService) {}

  /** GET /api/v1/access/host-role-map (API-ACC-13), right access:read. */
  getHostRoleMap(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'access:read', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.getMap(who)) } }));
  }

  /** PUT /api/v1/access/host-role-map (API-ACC-14), right access:manage. */
  setHostRoleMap(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'access:manage', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.setMap(who, call.body, call.idempotencyKey)) } }));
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
