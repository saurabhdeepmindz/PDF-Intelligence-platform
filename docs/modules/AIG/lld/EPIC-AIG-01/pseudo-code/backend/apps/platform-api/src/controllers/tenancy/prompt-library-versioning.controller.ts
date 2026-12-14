/**
 * @file    prompt-library-versioning.controller.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Receives the calls of the prompt library story. In plain words: one method per contract; both administrators may call them, and the service decides what each may see and change.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/prompt-library-versioning.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-007
 * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @subtask  ST-AIG01-007-BE-01
 */


import type { Caller, PromptLibraryVersioningService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { PromptLibraryVersioningDto as Dto } from '../../dtos/tenancy/prompt-library-versioning.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * PromptLibraryVersioningController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-007; workflows W26, W27, W34; frd FR-170; contracts API-AIG-08, API-AIG-09, API-AIG-10
 * @story    US-AIG01-007
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @ac       AC-AIG-08, AC-SEC-AIG-01
 */
export class PromptLibraryVersioningController {
  constructor(private readonly guard: GuardPort, private readonly service: PromptLibraryVersioningService) {}

  /** GET /api/v1/ai/prompts (API-AIG-08), right prompts:read. */
  listPrompts(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'prompts:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listPrompts(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((p) => Dto.toResponse(p)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** POST /api/v1/ai/prompts (API-AIG-09), right prompts:write. */
  createPromptVersion(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'prompts:write', async (who) => ({ status: 201, body: { data: Dto.toResponse(await this.service.createPromptVersion(who, call.body, call.idempotencyKey)) } }));
  }

  /** POST /api/v1/ai/prompts/{prompt_id}/approve (API-AIG-10), right prompts:write. */
  approvePromptVersion(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'prompts:write', async (who) => ({ status: 200, body: { data: Dto.toResponse(await this.service.approvePromptVersion(who, call.params, call.body, call.idempotencyKey)) } }));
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
