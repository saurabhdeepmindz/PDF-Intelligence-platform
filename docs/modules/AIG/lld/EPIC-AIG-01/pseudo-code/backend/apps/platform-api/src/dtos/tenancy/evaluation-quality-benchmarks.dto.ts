/**
 * @file    evaluation-quality-benchmarks.dto.ts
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
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/evaluation-quality-benchmarks.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-AIG01-011
 * @subtask ST-AIG01-011-BE-04
 */

/**
 * EvaluationQualityBenchmarksDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-011; workflows W26, W27, W34; frd FR-174.1, FR-174.2, FR-174.3, FR-174.4; contracts API-AIG-12, API-AIG-13, API-AIG-14
 * @story    US-AIG01-011
 * @contract API-AIG-12, API-AIG-13, API-AIG-14
 * @ac       AC-AIG-17, AC-AIG-18, AC-AIG-19, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 */
export class EvaluationQualityBenchmarksDto {
    // TODO: fields of the evaluation quality benchmarks dto: one per field of the contract request and response
    // TODO: API-AIG-12 field limit (integer (query)); required: No
    // TODO: API-AIG-12 field cursor (string (query)); required: No
    // TODO: API-AIG-13 field Idempotency-Key (string (header)); required: No
    // TODO: API-AIG-13 field body (object); required: Yes
    // TODO: API-AIG-14 field golden_set_id (string (identifier)); required: Yes
    // TODO: API-AIG-14 field Idempotency-Key (string (header)); required: No
    // TODO: API-AIG-14 field body (object); required: Yes
}
