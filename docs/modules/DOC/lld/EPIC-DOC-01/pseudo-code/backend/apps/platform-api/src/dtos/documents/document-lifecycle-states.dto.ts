/**
 * @file    document-lifecycle-states.dto.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The shape of the answers of the document lifecycle. In plain words: a change of state is shown with the states, the person, the time and the comment; the delete answers with no body.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/document-lifecycle-states.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-007
 * @ac       AC-DOC-19, AC-DOC-20, AC-DOC-21, AC-DOC-22, AC-DOC-23, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-09
 * @subtask  ST-DOC01-007-BE-04
 */


import type { LifecycleEvent } from '@pdf/documents';

export class DocumentLifecycleStatesDto {
  static toEvent(e: LifecycleEvent): Record<string, unknown> {
    return { document_id: e.documentId, from: e.from, to: e.to, comment: e.comment ?? null, changed_by: e.actorId, changed_at: e.at.toISOString() };
  }
}
