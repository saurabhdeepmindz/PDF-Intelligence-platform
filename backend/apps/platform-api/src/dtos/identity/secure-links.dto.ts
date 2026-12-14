/**
 * @file    secure-links.dto.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The shape of the secure link answers. In plain words: the made link with its address and end time, and what a link opens.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/dtos/identity/secure-links.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-013
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20, AC-SEC-IDN-01
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-04
 */

import type { CreatedLink, LinkedDocument } from '@pdf/identity';

/**
 * SecureLinksDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-DOC-34, API-DOC-35
 * @story    US-IDN01-013
 */
export class SecureLinksDto {
  static createdToResponse(l: CreatedLink): Record<string, unknown> {
    return { link_id: l.linkId, url: `/api/v1/links/${l.token}`, purpose: l.purpose, expires_at: l.expiresAt.toISOString() };
  }

  static linkedToResponse(l: LinkedDocument): Record<string, unknown> {
    return { document_id: l.documentId, purpose: l.purpose, name: l.info.name, content_type: l.info.contentType, size: l.info.size, expires_at: l.expiresAt.toISOString() };
  }
}
