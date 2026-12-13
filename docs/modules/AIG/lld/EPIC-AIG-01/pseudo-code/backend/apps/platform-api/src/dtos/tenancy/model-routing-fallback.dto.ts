/**
 * @file    model-routing-fallback.dto.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/model-routing-fallback.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-AIG01-006
 * @subtask ST-AIG01-006-BE-04
 */

/**
 * ModelRoutingFallbackDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-006; workflows W26, W27, W34; frd FR-169.1, FR-169.2, FR-169.3, FR-169.4; contracts API-AIG-06, API-AIG-07
 * @story    US-AIG01-006
 * @contract API-AIG-06, API-AIG-07
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 */
export class ModelRoutingFallbackDto {
    // TODO: fields of the model routing fallback dto: one per field of the contract request and response
    // TODO: API-AIG-06 field (none) (-); required: -
    // TODO: API-AIG-07 field Idempotency-Key (string (header)); required: No
    // TODO: API-AIG-07 field body (object); required: Yes
}
