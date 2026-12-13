/**
 * @file    error-handling-retry.dto.ts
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
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/error-handling-retry.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-PIP01-008
 * @subtask ST-PIP01-008-BE-04
 */

/**
 * ErrorHandlingRetryDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-008; workflows W19, W20; frd FR-138.1, FR-138.2, FR-138.3, FR-138.4, FR-138.5; contracts API-JOB-03
 * @story    US-PIP01-008
 * @contract API-JOB-03
 * @ac       AC-PIP-10, AC-PIP-11, AC-PIP-12, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 */
export class ErrorHandlingRetryDto {
    // TODO: fields of the error handling retry dto: one per field of the contract request and response
    // TODO: API-JOB-03 field job_id (string (identifier)); required: Yes
    // TODO: API-JOB-03 field Idempotency-Key (string (header)); required: No
    // TODO: API-JOB-03 field body (object); required: Yes
}
