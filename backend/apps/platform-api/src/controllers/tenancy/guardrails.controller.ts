/**
 * @file    guardrails.controller.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The thin routes of guardrails. In plain words: checks the right, calls the service once and answers in the standard shape.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/guardrails.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-012
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-15, API-AIG-16
 * @subtask  ST-AIG01-012-BE-01
 */


import type { Caller, GuardrailsService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { GuardrailsDto as Dto } from '../../dtos/tenancy/guardrails.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * GuardrailsController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-012; workflows W26, W27, W34; frd FR-175; contracts API-AIG-15, API-AIG-16
 * @story    US-AIG01-012
 * @contract API-AIG-15, API-AIG-16
 * @ac       AC-AIG-20, AC-SEC-AIG-01
 */
export class GuardrailsController {
  constructor(private readonly guard: GuardPort, private readonly service: GuardrailsService) {}

  /** GET /api/v1/ai/guardrails (API-AIG-15), right guardrails:read. */
  getGuardrails(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'guardrails:read', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.getGuardrails(who)) } }));
  }

  /** PUT /api/v1/ai/guardrails (API-AIG-16), right guardrails:write. */
  setGuardrails(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'guardrails:write', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.setGuardrails(who, call.body, call.idempotencyKey)) } }));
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
