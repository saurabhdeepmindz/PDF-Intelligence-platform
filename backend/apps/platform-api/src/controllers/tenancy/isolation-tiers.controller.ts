/**
 * @file    isolation-tiers.controller.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The entry of the isolation tier call. In plain words: checks the right to call, hands the request to the rules and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/isolation-tiers.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-008
 * @subtask ST-TEN01-008-BE-01
 */

import type { Caller, IsolationTiersService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { IsolationTiersDto as Dto } from '../../dtos/tenancy/isolation-tiers.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * IsolationTiersController
 * Receives the call of the story and answers in the standard shape.
 * In plain words: one method; it holds no rule of its own.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-008; workflows W22, W23; frd FR-156.1, FR-156.2, FR-156.3, FR-156.4; contracts API-TEN-12
 * @story    US-TEN01-008
 * @contract API-TEN-12
 * @ac       AC-TEN-12, AC-SEC-PADM-06-01
 */
export class IsolationTiersController {
  constructor(private readonly guard: GuardPort, private readonly service: IsolationTiersService) {}

  /** PUT /api/v1/tenants/{tenant_id}/isolation-tier (API-TEN-12), right tenant:isolation. */
  async setIsolationTier(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'tenant:isolation' })) as Session as Caller;
      return { status: 200, body: { data: Dto.toResponse(await this.service.setIsolationTier(who, call.params, call.body, call.idempotencyKey)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
