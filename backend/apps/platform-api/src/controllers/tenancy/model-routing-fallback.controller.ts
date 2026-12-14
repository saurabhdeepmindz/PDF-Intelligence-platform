/**
 * @file    model-routing-fallback.controller.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Receives the calls of the routing story. In plain words: one method per contract; both administrators may call them, and the service decides what each may see and change.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/model-routing-fallback.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-006
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-06, API-AIG-07
 * @subtask  ST-AIG01-006-BE-01
 */


import type { Caller, ModelRoutingFallbackService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { ModelRoutingFallbackDto as Dto } from '../../dtos/tenancy/model-routing-fallback.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * ModelRoutingFallbackController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-006; workflows W26, W27, W34; frd FR-169; contracts API-AIG-06, API-AIG-07
 * @story    US-AIG01-006
 * @contract API-AIG-06, API-AIG-07
 * @ac       AC-AIG-07, AC-SEC-AIG-01
 */
export class ModelRoutingFallbackController {
  constructor(private readonly guard: GuardPort, private readonly service: ModelRoutingFallbackService) {}

  /** GET /api/v1/ai/routing (API-AIG-06), right routing:read. */
  getAiRouting(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'routing:read', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.getAiRouting(who)) } }));
  }

  /** PUT /api/v1/ai/routing (API-AIG-07), right routing:write. */
  setAiRouting(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'routing:write', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.setAiRouting(who, call.body, call.idempotencyKey)) } }));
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
