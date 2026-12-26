/**
 * @file    consent-data-protection-controls.dto.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The answer shape of a data-subject request. In plain words: turns the record into the JSON of the contract; the value looked for is not in it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/dtos/redaction/consent-data-protection-controls.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-006
 * @ac       AC-RDX-24, AC-RDX-25, AC-RDX-26, AC-RDX-27, AC-RDX-28, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-53, API-DOC-54, API-DOC-55
 * @subtask  ST-RDX01-006-BE-04
 */


import type { SubjectRequestRow } from '@pdf/documents';

const iso = (d: Date | null): string | null => (d ? d.toISOString() : null);

export const ConsentDataProtectionControlsDto = {
  toRequest(r: SubjectRequestRow): Record<string, unknown> {
    return {
      id: r.id, kind: r.kind, status: r.status, reference: r.reference, purpose: r.purpose, received_at: r.receivedAt.toISOString(), due_at: r.dueAt.toISOString(), completed_at: iso(r.completedAt),
      documents_scanned: r.documentsScanned, documents_matched: r.documentsMatched, occurrences: r.occurrences, versions_made: r.versionsMade, truncated: r.truncated, failure: r.failure, created_by: r.createdBy,
      results: r.results.map((x) => ({ document_id: x.documentId, title: x.title, version: x.version, occurrences: x.occurrences, pages: x.pages, new_version: x.newVersion })),
    };
  },
};
