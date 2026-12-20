/**
 * @file    retention-legal-hold.dto.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The shape of the answers of the legal hold. In plain words: a hold is shown with whether it stands, the reason, the person and the time.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/retention-legal-hold.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-008
 * @ac       AC-DOC-24, AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-15, API-DOC-16
 * @subtask  ST-DOC01-008-BE-04
 */


import type { HoldView } from '@pdf/documents';

export class RetentionLegalHoldDto {
  static toHold(v: HoldView): Record<string, unknown> {
    return { document_id: v.documentId, legal_hold: v.held, reason: v.reason ?? null, placed_by: v.placedBy ?? null, placed_at: v.placedAt ? v.placedAt.toISOString() : null };
  }
}
