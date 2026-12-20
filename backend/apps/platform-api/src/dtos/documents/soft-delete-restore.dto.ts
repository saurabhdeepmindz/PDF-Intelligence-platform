/**
 * @file    soft-delete-restore.dto.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The shape of the answer of the restore. In plain words: the restored document is shown with its number, its state and the time of the restore.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/soft-delete-restore.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-009
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-10
 * @subtask  ST-DOC01-009-BE-04
 */


import type { RestoredView } from '@pdf/documents';

export class SoftDeleteRestoreDto {
  static toRestored(v: RestoredView): Record<string, unknown> {
    return { document_id: v.documentId, lifecycle_state: v.lifecycleState, restored_at: v.restoredAt.toISOString() };
  }
}
