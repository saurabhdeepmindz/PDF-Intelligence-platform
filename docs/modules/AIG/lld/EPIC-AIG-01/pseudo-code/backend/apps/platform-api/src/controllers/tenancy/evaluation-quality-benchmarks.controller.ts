/**
 * @file    evaluation-quality-benchmarks.controller.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Receives the calls of the golden set story. In plain words: one method per contract; both administrators may call them, and the service decides what each may see and change.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/evaluation-quality-benchmarks.controller.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-011
 * @ac       AC-AIG-17, AC-AIG-18, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @subtask  ST-AIG01-011-BE-01
 */


import type { Caller, EvaluationQualityBenchmarksService } from '@pdf/tenancy';
import type { Session } from '../../guards/access.guard';
import { EvaluationQualityBenchmarksDto as Dto } from '../../dtos/tenancy/evaluation-quality-benchmarks.dto';
import { failureAnswer } from '../../http/api-failure';
import type { ApiAnswer, ApiCall } from '../../http/api-failure';
import type { GuardPort } from './tenant-level-configuration.controller';

/**
 * EvaluationQualityBenchmarksController
 * Receives the calls of the story and answers in the standard shape.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-011; workflows W26, W27, W34; frd FR-174; contracts API-AIG-12, API-AIG-13, API-AIG-14
 * @story    US-AIG01-011
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @ac       AC-AIG-19, AC-SEC-AIG-01
 */
export class EvaluationQualityBenchmarksController {
  constructor(private readonly guard: GuardPort, private readonly service: EvaluationQualityBenchmarksService) {}

  /** GET /api/v1/ai/golden-sets (API-AIG-12), right golden:read. */
  listGoldenSets(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'golden:read', async (who) => {
      const q = call.query ?? {};
      const page = await this.service.listGoldenSets(who, { ...q, ...(q.limit !== undefined && /^\d+$/.test(q.limit) ? { limit: Number(q.limit) } : {}) });
      return { status: 200, body: { data: page.items.map((s) => Dto.toSet(s)), meta: { next_cursor: page.nextCursor ?? null } } };
    });
  }

  /** POST /api/v1/ai/golden-sets (API-AIG-13), right golden:write. */
  createGoldenSet(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'golden:write', async (who) => ({ status: 201, body: { data: Dto.toSet(await this.service.createGoldenSet(who, call.body, call.idempotencyKey)) } }));
  }

  /** POST /api/v1/ai/golden-sets/{golden_set_id}/runs (API-AIG-14), right golden:write. */
  runEvaluation(call: ApiCall): Promise<ApiAnswer> {
    return this.run(call, 'golden:write', async (who) => ({ status: 202, body: { data: Dto.toRun(await this.service.runEvaluation(who, call.params, call.body, call.idempotencyKey)) } }));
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
