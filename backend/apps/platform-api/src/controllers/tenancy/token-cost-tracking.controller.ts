/**
 * @file    token-cost-tracking.controller.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Receives the call of the token and cost story. In plain words: one method per contract; the right is checked first and the service does the rest.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/token-cost-tracking.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-009
 * @ac       AC-AIG-12, AC-AIG-13, AC-SEC-PADM-12-01, AC-SEC-PADM-12-02, AC-SEC-PADM-12-03, AC-SEC-PADM-12-04
 * @contract API-AIG-11
 * @subtask  ST-AIG01-009-BE-01
 */


import type { Caller, TokenCostTrackingService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { TokenCostTrackingDto as Dto } from '../../dtos/tenancy/token-cost-tracking.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * TokenCostTrackingController
 * Receives the call of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-009; workflows W26, W27, W34; frd FR-172; contracts API-AIG-11
 * @story    US-AIG01-009
 * @contract API-AIG-11
 * @ac       AC-AIG-12, AC-SEC-PADM-12-01
 */
export class TokenCostTrackingController {
  constructor(private readonly guard: GuardPort, private readonly service: TokenCostTrackingService) {}

  /** GET /api/v1/ai/cost (API-AIG-11), right ai:read. */
  getAiCost(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'ai:read', async (who) => {
      const q = call.query ?? {};
      const view = await this.service.getAiCost(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: Dto.toResponse(view), meta: { next_cursor: view.nextCursor ?? null } } };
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
