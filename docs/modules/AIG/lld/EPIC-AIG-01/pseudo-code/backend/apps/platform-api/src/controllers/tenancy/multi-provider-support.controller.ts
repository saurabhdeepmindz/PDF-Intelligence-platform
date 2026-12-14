/**
 * @file    multi-provider-support.controller.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Receives the calls of the AI provider story. In plain words: one method per contract; only a platform administrator may call them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/multi-provider-support.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-004
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01 to AC-SEC-PADM-10-05
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @subtask  ST-AIG01-004-BE-01
 */


import type { Caller, MultiProviderSupportService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { MultiProviderSupportDto as Dto } from '../../dtos/tenancy/multi-provider-support.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * MultiProviderSupportController
 * Receives the calls of the story and answers in the standard shape.
 * In plain words: the rights are checked first; the service does the rest; no answer carries a key.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-004; workflows W26, W27, W34; frd FR-167; contracts API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @story    US-AIG01-004
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @ac       AC-AIG-01, AC-SEC-PADM-10-01
 */
export class MultiProviderSupportController {
  constructor(private readonly guard: GuardPort, private readonly service: MultiProviderSupportService) {}

  /** GET /api/v1/ai/providers (API-AIG-01), right ai:read. */
  listAiProviders(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'ai:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listAiProviders(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((p) => Dto.toResponse(p)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** POST /api/v1/ai/providers (API-AIG-02), right ai:manage. */
  registerAiProvider(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'ai:manage', async (who) => ({ status: 201, body: { data: Dto.toResponse(await this.service.registerAiProvider(who, call.body, call.idempotencyKey)) } }));
  }

  /** PATCH /api/v1/ai/providers/{provider_id} (API-AIG-03), right ai:manage. */
  updateAiProvider(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'ai:manage', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.updateAiProvider(who, call.params, call.body, call.idempotencyKey)) } }));
  }

  /** DELETE /api/v1/ai/providers/{provider_id} (API-AIG-04), right ai:manage. */
  deleteAiProvider(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'ai:manage', async (who) => {
      await this.service.deleteAiProvider(who, call.params, call.idempotencyKey);
      return { status: 204, body: undefined };
    });
  }

  /** POST /api/v1/ai/providers/{provider_id}/test (API-AIG-05), right ai:manage. */
  testAiProvider(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'ai:manage', async (who) => ({ status: 200, body: { data: Dto.toTestResponse(await this.service.testAiProvider(who, call.params, call.idempotencyKey)) } }));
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
