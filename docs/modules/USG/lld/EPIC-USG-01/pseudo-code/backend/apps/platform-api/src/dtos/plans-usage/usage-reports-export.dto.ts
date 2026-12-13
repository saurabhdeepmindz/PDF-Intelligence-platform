/**
 * @file    usage-reports-export.dto.ts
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
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/dtos/plans-usage/usage-reports-export.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-USG01-007
 * @subtask ST-USG01-007-BE-04
 */

/**
 * UsageReportsExportDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-007; workflows W29, W30; frd FR-184.1, FR-184.2, FR-184.3, FR-184.4; contracts API-USG-07, API-USG-08
 * @story    US-USG01-007
 * @contract API-USG-07, API-USG-08
 * @ac       AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 */
export class UsageReportsExportDto {
    // TODO: fields of the usage reports export dto: one per field of the contract request and response
    // TODO: API-USG-07 field limit (integer (query)); required: No
    // TODO: API-USG-07 field cursor (string (query)); required: No
    // TODO: API-USG-08 field Idempotency-Key (string (header)); required: No
    // TODO: API-USG-08 field body (object); required: Yes
}
