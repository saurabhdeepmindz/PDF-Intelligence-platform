/**
 * @file    document-comparison.dto.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * The shape of a comparison in the words of the contract. In plain words: the numbers and the list of changes with the place of each.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/apps/platform-api/src/dtos/compare/document-comparison.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-001
 * @ac       AC-CMP-01, AC-CMP-02, AC-CMP-03
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-001-BE-04
 */


import type { ComparisonRow } from '@pdf/documents';

type Place = NonNullable<ComparisonRow['changes'][number]['from']>;
const place = (p: Place | null): Record<string, unknown> | null => (p ? { block_id: p.ref, page: p.page, section: p.section, bbox: { ...p.bbox }, text: p.text } : null);

export const DocumentComparisonDto = {
  toComparison(r: ComparisonRow): Record<string, unknown> {
    return {
      id: r.id, document_id: r.documentId, from_version: r.fromVersion, to_version: r.toVersion,
      options: { ignore_whitespace: r.options.ignoreWhitespace, ignore_case: r.options.ignoreCase },
      summary: { added: r.stats.added, deleted: r.stats.deleted, changed: r.stats.changed, unchanged: r.stats.unchanged, identical: r.stats.identical, pages_from: r.stats.pagesFrom, pages_to: r.stats.pagesTo },
      changes: r.changes.map((c, i) => ({ id: i + 1, type: c.kind, from: place(c.from), to: place(c.to), similarity: c.similarity, segments: c.segments.map((s) => ({ op: s.op, text: s.text })) })),
      created_by: r.createdBy, created_at: r.createdAt.toISOString(),
    };
  },
};
