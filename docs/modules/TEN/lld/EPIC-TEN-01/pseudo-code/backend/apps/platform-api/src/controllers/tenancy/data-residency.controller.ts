/**
 * @file    data-residency.controller.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The entry of the data region call. In plain words: checks the right to call, hands the request to the rules and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/data-residency.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-010
 * @subtask ST-TEN01-010-BE-01
 */

import type { Caller, DataResidencyService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { DataResidencyDto as Dto } from '../../dtos/tenancy/data-residency.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * DataResidencyController
 * Receives the call of the story and answers in the standard shape.
 * In plain words: one method; it holds no rule of its own.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-010; workflows W22, W23; frd FR-158.1, FR-158.2, FR-158.3, FR-158.4; contracts API-TEN-11
 * @story    US-TEN01-010
 * @contract API-TEN-11
 * @ac       AC-TEN-19, AC-SEC-TEN-01
 */
export class DataResidencyController {
  constructor(private readonly guard: GuardPort, private readonly service: DataResidencyService) {}

  /** PUT /api/v1/tenants/{tenant_id}/isolation-region (API-TEN-11), right tenant:region. */
  async setTenantRegion(call: ApiCall): Promise<ApiAnswer> {
    try {
      const who = (await this.guard.canActivate({ method: call.method, path: call.path, credential: call.credential, permission: 'tenant:region' })) as Session as Caller;
      return { status: 200, body: { data: Dto.toResponse(await this.service.setTenantRegion(who, call.params, call.body, call.idempotencyKey)) } };
    } catch (e) {
      return failureAnswer(e, call.requestId);
    }
  }
}
