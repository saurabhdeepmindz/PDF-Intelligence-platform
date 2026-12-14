/**
 * @file    tenant-level-configuration.controller.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The entry of the tenant-level configuration calls. In plain words: checks the right to call, hands the request to the rules,
 * and answers in the standard shape. It holds no rule of its own.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/tenant-level-configuration.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-006
 * @subtask ST-TEN01-006-BE-01
 */
import type { Caller, TenantLevelConfigurationService } from '@pdf/tenancy';
import type { AccessGranted, AccessRequest, Session } from '../../guards/access.guard';
import { TenantLevelConfigurationDto as Dto } from '../../dtos/tenancy/tenant-level-configuration.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';

export interface GuardPort { canActivate(input: AccessRequest): Promise<AccessGranted> }

/**
 * TenantLevelConfigurationController
 * Receives the calls of the story and answers in the standard shape.
 * In plain words: one method per contract; the tenant of an own-tenant call is the session's, never a value of the request.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-006; workflows W22, W23; frd FR-154.1, FR-154.2, FR-154.3, FR-154.4; contracts API-TEN-04, API-TEN-09, API-TEN-10, API-TEN-18
 * @story    US-TEN01-006
 * @contract API-TEN-04, API-TEN-09, API-TEN-10, API-TEN-18
 * @ac       AC-TEN-07, AC-SEC-PADM-05-01, AC-SEC-PADM-05-02, AC-SEC-PADM-05-03, AC-SEC-PADM-05-04, AC-SEC-PADM-05-05
 */
export class TenantLevelConfigurationController {
  constructor(private readonly guard: GuardPort, private readonly service: TenantLevelConfigurationService) {}

  /** GET /api/v1/tenants/current (API-TEN-09), right tenant:read. */
  getCurrentTenant(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'tenant:read', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.getCurrentTenant(who)) } }));
  }

  /** PATCH /api/v1/tenants/current (API-TEN-10), right tenant:settings. */
  updateCurrentTenant(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'tenant:settings', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.updateCurrentTenant(who, call.body, call.idempotencyKey)) } }));
  }

  /** POST /api/v1/tenants/current/exports (API-TEN-18), right tenant:export; the work runs later, so the answer is 202. */
  createTenantExport(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'tenant:export', async (who) => ({ status: 202, body: { data: await this.service.createTenantExport(who, call.body, call.idempotencyKey) } }));
  }

  /** PATCH /api/v1/tenants/{tenant_id} (API-TEN-04), right tenant:update. */
  updateTenant(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'tenant:update', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.updateTenant(who, call.params, call.body, call.idempotencyKey)) } }));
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
