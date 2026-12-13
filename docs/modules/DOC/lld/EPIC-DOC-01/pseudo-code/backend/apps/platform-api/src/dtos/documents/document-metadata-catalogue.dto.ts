/**
 * @file    document-metadata-catalogue.dto.ts
 * @module  EPIC-DOC-01 Document repository, versions, retention and recycle bin
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/document-metadata-catalogue.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-DOC01-004
 * @subtask ST-DOC01-004-BE-04
 */

/**
 * DocumentMetadataCatalogueDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-DOC-01; stories US-DOC01-004; workflows W4, W5; frd FR-018.1, FR-018.2, FR-018.3, FR-018.4, FR-018.5; contracts API-DOC-06, API-DOC-07
 * @story    US-DOC01-004
 * @contract API-DOC-06, API-DOC-07
 * @ac       AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 */
export class DocumentMetadataCatalogueDto {
    // TODO: fields of the document metadata catalogue dto: one per field of the contract request and response
    // TODO: API-DOC-06 field limit (integer (query)); required: No
    // TODO: API-DOC-06 field cursor (string (query)); required: No
    // TODO: API-DOC-06 field status (string (query)); required: No
    // TODO: API-DOC-06 field tag (string (query)); required: No
    // TODO: API-DOC-06 field sort (string (query)); required: No
    // TODO: API-DOC-07 field document_id (string (identifier)); required: Yes
}
