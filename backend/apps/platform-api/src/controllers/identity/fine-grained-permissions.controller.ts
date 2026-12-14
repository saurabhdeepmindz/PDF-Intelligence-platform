/**
 * @file    fine-grained-permissions.controller.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The entry of the permissions call. In plain words: checks the right to call, hands the request to the rules and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/controllers/identity/fine-grained-permissions.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-IDN01-010
 * @subtask ST-IDN01-010-BE-01
 */

import type { FineGrainedPermissionsService, IdentityCaller } from '@pdf/identity';
import type { Session } from '../../guards/access.guard';
import { FineGrainedPermissionsDto as Dto } from '../../dtos/identity/fine-grained-permissions.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * FineGrainedPermissionsController
 * Receives the call of the story and answers in the standard shape.
 * In plain words: one method per contract; the tenant is the session's, never a value of the request.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-010; workflows none; frd FR-162; contracts API-ACC-08
 * @story    US-IDN01-010
 * @contract API-ACC-08
 * @ac       AC-IDN-12, AC-SEC-IDN-01
 */
export class FineGrainedPermissionsController {
  constructor(private readonly guard: GuardPort, private readonly service: FineGrainedPermissionsService) {}

  /** GET /api/v1/access/permissions (API-ACC-08), right access:read. */
  async listPermissions(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'access:read' })) as Session;
      return { status: 200, body: { data: Dto.toResponse(await this.service.listPermissions(who as IdentityCaller)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
