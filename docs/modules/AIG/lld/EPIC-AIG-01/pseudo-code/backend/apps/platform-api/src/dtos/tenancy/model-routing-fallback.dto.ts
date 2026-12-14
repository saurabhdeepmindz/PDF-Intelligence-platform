/**
 * @file    model-routing-fallback.dto.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The shape of the routing answer. In plain words: the rules, the time limit and what a tenant may use, as the contract shows them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/model-routing-fallback.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-006
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-06, API-AIG-07
 * @subtask  ST-AIG01-006-BE-04
 */


import type { RoutingView } from '@pdf/tenancy';

/**
 * ModelRoutingFallbackDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-AIG-06, API-AIG-07
 * @story    US-AIG01-006
 */
export class ModelRoutingFallbackDto {
  static toResponse(v: RoutingView): Record<string, unknown> {
    return {
      scope: v.scope,
      rules: v.rules.map((r) => ({ task: r.task, cost_tier: r.costTier, chain: r.chain.map((s) => ({ provider_id: s.providerId, model: s.model ?? null, ...(s.usable !== undefined ? { usable: s.usable } : {}) })) })),
      timeout_seconds: v.timeoutSeconds,
      forbidden_provider_ids: v.forbiddenProviderIds,
      ...(v.privateModelsOnly !== undefined ? { private_models_only: v.privateModelsOnly } : {}),
      ...(v.uncovered ? { uncovered: v.uncovered.map((u) => ({ task: u.task, cost_tier: u.costTier })) } : {}),
      updated_at: v.updatedAt?.toISOString() ?? null,
    };
  }
}
