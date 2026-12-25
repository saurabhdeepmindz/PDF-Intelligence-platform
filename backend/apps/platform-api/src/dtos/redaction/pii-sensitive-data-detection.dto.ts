/**
 * @file    pii-sensitive-data-detection.dto.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The shapes of the proposals of redaction and of the data types of a tenant. In plain words: what the caller sees: the finds with type, page, place, confidence and a hidden preview; the data found itself is never shown.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/dtos/redaction/pii-sensitive-data-detection.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-04
 */


import type { RedactionRow, RedactionTypeRow } from '@pdf/documents';

export const PiiSensitiveDataDetectionDto = {
  /** A proposal with its finds, in the order of the document. */
  toRedaction(r: RedactionRow): Record<string, unknown> {
    const by: Record<string, number> = {};
    for (const i of r.items) by[i.type] = (by[i.type] ?? 0) + 1;
    return {
      id: r.id, document_id: r.documentId, version: r.version, status: r.status, count: r.itemCount, flagged: r.flagged, truncated: r.truncated, by_type: by,
      items: r.items.map((i) => ({ id: i.id, type: i.type, page: i.page, block_id: i.blockId, start: i.start, end: i.end, confidence: i.confidence, level: i.level, needs_review: i.needsReview, preview: i.preview, decision: i.decision, source: i.source, decided_by: i.decidedBy ?? null, decided_at: i.decidedAt ? i.decidedAt.toISOString() : null })),
      created_by: r.createdBy, created_at: r.createdAt.toISOString(),
      applied_version: r.appliedVersion ?? null, applied_by: r.appliedBy ?? null, applied_at: r.appliedAt ? r.appliedAt.toISOString() : null,
    };
  },

  /** One data type of a tenant. */
  toType(t: RedactionTypeRow): Record<string, unknown> {
    return { id: t.id, name: t.name, label: t.label, mask: t.mask, created_by: t.createdBy, created_at: t.createdAt.toISOString() };
  },
};
