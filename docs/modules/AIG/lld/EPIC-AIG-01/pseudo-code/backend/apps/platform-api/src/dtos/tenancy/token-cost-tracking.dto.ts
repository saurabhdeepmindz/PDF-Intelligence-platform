/**
 * @file    token-cost-tracking.dto.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Describes the shape of the cost data the contract carries.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/token-cost-tracking.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-009
 * @ac       AC-AIG-12, AC-AIG-13, AC-SEC-PADM-12-01, AC-SEC-PADM-12-02, AC-SEC-PADM-12-03, AC-SEC-PADM-12-04
 * @contract API-AIG-11
 * @subtask  ST-AIG01-009-BE-04
 */


import { formatCost } from '@pdf/tenancy';
import type { CallRecord, CostTotals, CostView } from '@pdf/tenancy';

const figures = (t: CostTotals): Record<string, unknown> => ({ calls: t.calls, input_tokens: t.inputTokens, output_tokens: t.outputTokens, cost: formatCost(t.costMicro), cached_calls: t.cachedCalls, unpriced_calls: t.unpricedCalls });
const call = (c: CallRecord): Record<string, unknown> => ({
  id: c.id, tenant_id: c.tenantId, request_id: c.requestId, document_id: c.documentId ?? null, feature: c.feature, task: c.task, provider_id: c.providerId, model: c.model,
  prompt_id: c.promptId ?? null, prompt_version: c.promptVersion ?? null, input_tokens: c.inputTokens, output_tokens: c.outputTokens, cost: formatCost(c.costMicro), priced: c.priced, cached: c.cached, occurred_at: c.occurredAt.toISOString(),
});

/**
 * TokenCostTrackingDto
 * Describes the shape of the data the contract carries. Amounts are text with six decimals so no digit is lost.
 *
 * @contract API-AIG-11
 * @story    US-AIG01-009
 */
export class TokenCostTrackingDto {
  static toResponse(v: CostView): Record<string, unknown> {
    return {
      group_by: v.groupBy, currency: v.currency, totals: figures(v.totals),
      ...(v.groupBy === 'call' ? { calls: v.calls.map(call) } : { groups: v.groups.map((g) => ({ key: g.key, ...figures(g) })), truncated: v.truncated }),
    };
  }
}
