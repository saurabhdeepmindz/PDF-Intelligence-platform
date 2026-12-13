/**
 * @file    full-text-search.dto.ts
 * @module  EPIC-SRC-01 Semantic search and knowledge base
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @lld-file      docs/modules/SRC/lld/EPIC-SRC-01/LLD-EPIC-SRC-01-semantic-search-and-knowledge-base-v0.1.md
 * @pseudo-source docs/modules/SRC/lld/EPIC-SRC-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/full-text-search.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-SRC01-001
 * @subtask ST-SRC01-001-BE-04
 */

/**
 * FullTextSearchDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-SRC-01; stories US-SRC01-001; workflows W11; frd FR-079.1, FR-079.2, FR-079.3, FR-079.4, FR-079.5; contracts API-SRC-01
 * @story    US-SRC01-001
 * @contract API-SRC-01
 * @ac       AC-SRC-01, AC-SRC-02, AC-SRC-03, AC-SRC-04, AC-SRC-05, AC-SEC-SRC-01, AC-SEC-SRC-02, AC-SEC-SRC-03, AC-SEC-SRC-04
 */
export class FullTextSearchDto {
    // TODO: fields of the full text search dto: one per field of the contract request and response
    // TODO: API-SRC-01 field Idempotency-Key (string (header)); required: No
    // TODO: API-SRC-01 field body (object); required: Yes
}
