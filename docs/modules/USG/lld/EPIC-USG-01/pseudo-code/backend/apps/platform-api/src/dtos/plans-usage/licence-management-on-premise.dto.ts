/**
 * @file    licence-management-on-premise.dto.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/dtos/plans-usage/licence-management-on-premise.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-USG01-008
 * @subtask ST-USG01-008-BE-04
 */

/**
 * LicenceManagementOnPremiseDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-008; workflows W29, W30; frd FR-185.1, FR-185.2, FR-185.3, FR-185.4; contracts API-USG-09, API-USG-10
 * @story    US-USG01-008
 * @contract API-USG-09, API-USG-10
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 */
export class LicenceManagementOnPremiseDto {
    // TODO: fields of the licence management on premise dto: one per field of the contract request and response
    // TODO: API-USG-09 field limit (integer (query)); required: No
    // TODO: API-USG-09 field cursor (string (query)); required: No
    // TODO: API-USG-10 field licence_id (string (identifier)); required: Yes
    // TODO: API-USG-10 field Idempotency-Key (string (header)); required: No
    // TODO: API-USG-10 field body (object); required: Yes
}
