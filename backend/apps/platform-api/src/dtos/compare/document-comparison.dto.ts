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
type Ref = NonNullable<ComparisonRow['sections'][number]['from']>;
const ref = (s: Ref | null): Record<string, unknown> | null => (s ? { section_id: s.id, number: s.number, title: s.title, level: s.level, page: s.page } : null);
const place = (p: Place | null): Record<string, unknown> | null => (p ? { block_id: p.ref, page: p.page, section: p.section, bbox: { ...p.bbox }, text: p.text } : null);

type Visual = NonNullable<ComparisonRow['visual']>;
const IMAGE = (d: string): string => `/api/v1/documents/${d}/pages/{page_number}/image`;
const size = (s: { width: number; height: number } | null): Record<string, number> | null => (s ? { width: s.width, height: s.height } : null);
function visual(v: Visual, documentId: string): Record<string, unknown> {
  return {
    unit: v.unit, origin: v.origin, region_count: v.regionCount, pages_with_differences: v.pagesWithDifferences,
    views: { side_by_side: { left: 'from', right: 'to', draw: 'from regions on the left picture, to regions on the right picture' }, overlay: { base: 'to', draw: 'from regions (deleted, changed) and to regions (added, changed) on the picture of the new version', needs: 'aligned pages' } },
    images: { route: IMAGE(documentId), from: { available: v.imagesFrom }, to: { available: v.imagesTo }, note: 'The route of the page pictures serves the current version of the document; the picture of an earlier version is not available through it.' },
    pages: v.pages.map((p) => ({ page: p.page, from: size(p.from), to: size(p.to), aligned: p.aligned, regions: p.regions.map((r) => ({ id: r.id, change_id: r.changeId + 1, side: r.side, type: r.kind, page: r.page, bbox: { ...r.bbox }, relative: r.relative ? { ...r.relative } : null, similarity: r.similarity })) })),
  };
}

export const DocumentComparisonDto = {
  toComparison(r: ComparisonRow): Record<string, unknown> {
    return {
      id: r.id, document_id: r.documentId, from_version: r.fromVersion, to_version: r.toVersion,
      options: { ignore_whitespace: r.options.ignoreWhitespace, ignore_case: r.options.ignoreCase },
      summary: { added: r.stats.added, deleted: r.stats.deleted, changed: r.stats.changed, unchanged: r.stats.unchanged, identical: r.stats.identical, pages_from: r.stats.pagesFrom, pages_to: r.stats.pagesTo, structured: { from: r.stats.structured.from, to: r.stats.structured.to }, sections: { added: r.stats.sections.added, removed: r.stats.sections.removed, changed: r.stats.sections.changed, unchanged: r.stats.sections.unchanged, moved: r.stats.sections.moved, renumbered: r.stats.sections.renumbered, needs_review: r.stats.sections.needsReview } },
      changes: r.changes.map((c, i) => ({ id: i + 1, type: c.kind, from: place(c.from), to: place(c.to), similarity: c.similarity, segments: c.segments.map((s) => ({ op: s.op, text: s.text })) })),
      sections: r.sections.map((p, i) => ({ id: i + 1, status: p.status, from: ref(p.from), to: ref(p.to), score: p.score, needs_review: p.needsReview, moved: p.moved, renumbered: p.renumbered, retitled: p.retitled, changes: p.changes.map((c, k) => ({ id: k + 1, type: c.kind, from: place(c.from), to: place(c.to), similarity: c.similarity, segments: c.segments.map((x) => ({ op: x.op, text: x.text })) })) })),
      visual: r.visual ? visual(r.visual, r.documentId) : null,
      carried_feedback: { carried: r.carried.filter((c) => c.status === 'carried').length, needs_decision: r.carried.filter((c) => c.status === 'needs_decision').length, items: r.carried.map((c) => ({ feedback_id: c.feedbackId, text: c.text, status: c.status, reason: c.reason, came_from_version: c.cameFromVersion, carried_to_version: c.carriedToVersion, from_section: ref(c.fromSection), to_section: ref(c.toSection), confirm: c.confirm, section_changed: c.sectionChanged })) },
      ai_summary: r.summary ? { status: r.summary.status, machine_written: r.summary.status !== 'approved', model: r.summary.model, generated_at: r.summary.generatedAt, approved_by: r.summary.approvedBy, approved_at: r.summary.approvedAt, note: r.summary.note, dropped: r.summary.dropped, statements: r.summary.statements.map((s) => ({ text: s.text, change_ids: s.changeIds.map((n) => n + 1), section_ids: s.sectionIds.map((n) => n + 1) })) } : null,
      created_by: r.createdBy, created_at: r.createdAt.toISOString(),
    };
  },
};
