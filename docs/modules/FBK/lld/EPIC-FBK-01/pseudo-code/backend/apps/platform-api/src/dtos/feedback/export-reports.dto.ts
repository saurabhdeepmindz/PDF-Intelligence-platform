/**
 * @file    export-reports.dto.ts
 * @module  EPIC-FBK-01 Feedback, annotations and collaboration
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/export-reports.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-FBK01-010
 * @subtask ST-FBK01-010-BE-04
 */

/**
 * ExportReportsDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-FBK-01; stories US-FBK01-010; workflows W15; frd FR-114.1, FR-114.2, FR-114.3, FR-114.4; contracts API-FBK-06
 * @story    US-FBK01-010
 * @contract API-FBK-06
 * @ac       AC-FBK-32, AC-FBK-33, AC-FBK-34, AC-FBK-35, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-03, AC-SEC-FBK-04
 */
export class ExportReportsDto {
    // TODO: fields of the export reports dto: one per field of the contract request and response
    // TODO: API-FBK-06 field Idempotency-Key (string (header)); required: No
    // TODO: API-FBK-06 field body (object); required: Yes
}
