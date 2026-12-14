/**
 * @file    guardrails.dto.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The shapes of guardrail settings. In plain words: how the settings look on the way out.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/guardrails.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-012
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-15, API-AIG-16
 * @subtask  ST-AIG01-012-BE-04
 */


import type { GuardrailSettings, GuardrailsView } from '@pdf/tenancy';

const out = (s: GuardrailSettings): Record<string, unknown> => ({
  filter_rules: s.filterRules.map((r) => ({ category: r.category, action: r.action })),
  masking_on: s.maskingOn,
  masked_fields: s.maskedFields,
  hidden_instructions_action: s.hiddenInstructionsAction,
});

/**
 * GuardrailsDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-AIG-15, API-AIG-16
 * @story    US-AIG01-012
 */
export class GuardrailsDto {
  static toResponse(v: GuardrailsView): Record<string, unknown> {
    return { scope: v.scope, ...out(v.settings), effective: out(v.effective), updated_at: v.updatedAt?.toISOString() ?? null };
  }
}
