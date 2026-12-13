/**
 * @file    priority-scheduling.dto.ts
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
 * @pseudo-source docs/modules/PIP/lld/EPIC-PIP-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/priority-scheduling.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-PIP01-009
 * @subtask ST-PIP01-009-BE-04
 */

/**
 * PrioritySchedulingDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-PIP-01; stories US-PIP01-009; workflows W19, W20; frd FR-139.1, FR-139.2, FR-139.3, FR-139.4; contracts API-JOB-05
 * @story    US-PIP01-009
 * @contract API-JOB-05
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 */
export class PrioritySchedulingDto {
    // TODO: fields of the priority scheduling dto: one per field of the contract request and response
    // TODO: API-JOB-05 field job_id (string (identifier)); required: Yes
    // TODO: API-JOB-05 field Idempotency-Key (string (header)); required: No
    // TODO: API-JOB-05 field body (object); required: Yes
}
