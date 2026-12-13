/**
 * @file    prompt-library-versioning.dto.ts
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
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/prompt-library-versioning.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-AIG01-007
 * @subtask ST-AIG01-007-BE-04
 */

/**
 * PromptLibraryVersioningDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-007; workflows W26, W27, W34; frd FR-170.1, FR-170.2, FR-170.3, FR-170.4, FR-170.5; contracts API-AIG-08, API-AIG-09, API-AIG-10
 * @story    US-AIG01-007
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @ac       AC-AIG-08, AC-SEC-PADM-11-01, AC-SEC-PADM-11-02, AC-SEC-PADM-11-03, AC-SEC-PADM-11-04, AC-SEC-PADM-11-05
 */
export class PromptLibraryVersioningDto {
    // TODO: fields of the prompt library versioning dto: one per field of the contract request and response
    // TODO: API-AIG-08 field limit (integer (query)); required: No
    // TODO: API-AIG-08 field cursor (string (query)); required: No
    // TODO: API-AIG-09 field Idempotency-Key (string (header)); required: No
    // TODO: API-AIG-09 field body (object); required: Yes
    // TODO: API-AIG-10 field prompt_id (string (identifier)); required: Yes
    // TODO: API-AIG-10 field Idempotency-Key (string (header)); required: No
    // TODO: API-AIG-10 field body (object); required: Yes
}
