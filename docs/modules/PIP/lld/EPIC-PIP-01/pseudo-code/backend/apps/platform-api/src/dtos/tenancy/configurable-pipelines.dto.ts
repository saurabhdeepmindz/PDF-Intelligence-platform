/**
 * @file    configurable-pipelines.dto.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @lld-file      docs/modules/PIP/lld/EPIC-PIP-01/LLD-EPIC-PIP-01-pipelines-and-jobs-v0.1.md
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/configurable-pipelines.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-PIP01-006
 * @subtask ST-PIP01-006-BE-04
 */

/**
 * ConfigurablePipelinesDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-006; workflows W19, W20; frd FR-136.1, FR-136.2, FR-136.3, FR-136.4, FR-136.5; contracts API-PIP-03, API-PIP-04
 * @story    US-PIP01-006
 * @contract API-PIP-03, API-PIP-04
 * @ac       AC-PIP-04, AC-PIP-05, AC-PIP-06, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 */
export class ConfigurablePipelinesDto {
    // TODO: fields of the configurable pipelines dto: one per field of the contract request and response
    // TODO: API-PIP-04 field pipeline_id (string (identifier)); required: Yes
    // TODO: API-PIP-04 field Idempotency-Key (string (header)); required: No
    // TODO: API-PIP-04 field body (object); required: Yes
    // TODO: API-PIP-03 field pipeline_id (string (identifier)); required: Yes
    // TODO: API-PIP-03 field Idempotency-Key (string (header)); required: No
    // TODO: API-PIP-03 field body (object); required: Yes
}
