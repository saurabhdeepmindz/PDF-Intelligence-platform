/**
 * @file    bring-your-own-keys-models.controller.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The entry of the tenant key call. In plain words: checks the right to call, hands the request to the rules and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/bring-your-own-keys-models.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-009
 * @subtask ST-TEN01-009-BE-01
 */

import type { BringYourOwnKeysModelsService, Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { BringYourOwnKeysModelsDto as Dto } from '../../dtos/tenancy/bring-your-own-keys-models.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * BringYourOwnKeysModelsController
 * Receives the call of the story and answers in the standard shape.
 * In plain words: one method; it holds no rule of its own and never passes the body on to a log.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-009; workflows W22, W23; frd FR-157.1, FR-157.2, FR-157.3, FR-157.4; contracts API-TEN-13
 * @story    US-TEN01-009
 * @contract API-TEN-13
 * @ac       AC-TEN-15, AC-TEN-16, AC-SEC-TEN-01
 */
export class BringYourOwnKeysModelsController {
  constructor(private readonly guard: GuardPort, private readonly service: BringYourOwnKeysModelsService) {}

  /** PUT /api/v1/tenants/{tenant_id}/encryption-keys (API-TEN-13), right tenant:keys. */
  async setTenantKeys(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'tenant:keys' })) as Session as Caller;
      return { status: 200, body: { data: Dto.toResponse(await this.service.setTenantKeys(who, call.params, call.body, call.idempotencyKey)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
