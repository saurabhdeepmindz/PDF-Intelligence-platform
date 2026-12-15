/**
 * @file    plans-entitlements.controller.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Receives the plan calls and answers in the standard shape. In plain words: the front door of plans; it only passes the call on.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/controllers/plans-usage/plans-entitlements.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-01
 */


import type { PlansEntitlementsService } from '@pdf/plans-usage';
import type { Caller } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { PlansEntitlementsDto as Dto } from '../../dtos/plans-usage/plans-entitlements.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from '../tenancy/tenant-level-configuration.controller';

/**
 * PlansEntitlementsController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-006; workflows W29, W30; frd FR-183; contracts API-USG-01, API-USG-02, API-USG-03
 * @story    US-USG01-006
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @ac       AC-USG-05, AC-SEC-PADM-15-01
 */
export class PlansEntitlementsController {
  constructor(private readonly guard: GuardPort, private readonly service: PlansEntitlementsService) {}

  /** GET /api/v1/usage/plans (API-USG-01), right plans:read. */
  listPlans(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'plans:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listPlans(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((p) => Dto.toResponse(p)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** POST /api/v1/usage/plans (API-USG-02), right plans:write. Answers 201 with the plan. */
  createPlan(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'plans:write', async (who) => ({ status: 201, body: { data: Dto.toResponse(await this.service.createPlan(who, call.body, call.idempotencyKey)) } }));
  }

  /** PATCH /api/v1/usage/plans/{plan_id} (API-USG-03), right plans:write. */
  changePlan(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'plans:write', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.changePlan(who, call.params, call.body, call.idempotencyKey)) } }));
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
