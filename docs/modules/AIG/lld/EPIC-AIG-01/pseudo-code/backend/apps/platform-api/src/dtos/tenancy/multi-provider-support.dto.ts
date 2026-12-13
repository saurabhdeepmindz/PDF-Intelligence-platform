/**
 * @file    multi-provider-support.dto.ts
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
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/multi-provider-support.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-AIG01-004
 * @subtask ST-AIG01-004-BE-04
 */

/**
 * MultiProviderSupportDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-004; workflows W26, W27, W34; frd FR-167.1, FR-167.2, FR-167.3, FR-167.4; contracts API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @story    US-AIG01-004
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01, AC-SEC-PADM-10-02, AC-SEC-PADM-10-03, AC-SEC-PADM-10-04, AC-SEC-PADM-10-05
 */
export class MultiProviderSupportDto {
    // TODO: fields of the multi provider support dto: one per field of the contract request and response
    // TODO: API-AIG-01 field limit (integer (query)); required: No
    // TODO: API-AIG-01 field cursor (string (query)); required: No
    // TODO: API-AIG-02 field Idempotency-Key (string (header)); required: No
    // TODO: API-AIG-02 field body (object); required: Yes
    // TODO: API-AIG-03 field provider_id (string (identifier)); required: Yes
    // TODO: API-AIG-03 field Idempotency-Key (string (header)); required: No
    // TODO: API-AIG-03 field body (object); required: No
    // TODO: API-AIG-04 field provider_id (string (identifier)); required: Yes
    // TODO: API-AIG-05 field provider_id (string (identifier)); required: Yes
    // TODO: API-AIG-05 field Idempotency-Key (string (header)); required: No
    // TODO: API-AIG-05 field body (object); required: Yes
}
