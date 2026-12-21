/**
 * @file    structured-output.dto.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The shape of the structured output on the wire. In plain words: turns the canonical document into the published snake_case shape, or, for Markdown and HTML, the document reference and the text.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/structured-output.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-006
 * @ac       AC-STR-21, AC-STR-22, AC-STR-23, AC-STR-24
 * @contract API-CNT-06
 * @subtask  ST-STR01-006-BE-04
 */


import type { CanonicalDocument, RegenerateAccepted, StructureAnswer } from '@pdf/documents';

const point = (b: { x: number; y: number; width: number; height: number }) => ({ x: b.x, y: b.y, width: b.width, height: b.height });

function document(d: CanonicalDocument): Record<string, unknown> {
  return {
    document: { document_id: d.document.id, version: d.document.version, title: d.document.title, page_count: d.document.pageCount },
    notes: d.notes,
    sections: d.sections.map((s) => ({
      section_id: s.sectionId, parent_id: s.parentId, level: s.level, confidence: s.confidence, number: s.number ? { printed: s.number.printed, label: s.number.label, keyword: s.number.keyword } : null, title: s.title,
      heading: s.heading ? { block_id: s.heading.blockId, text: s.heading.text, page: s.heading.page, bbox: point(s.heading.bbox), source: s.heading.source, origin: s.heading.origin, confidence: s.heading.confidence } : null,
      children: s.children,
      blocks: s.blocks.map((b) => ({ block_id: b.blockId, type: b.type, text: b.text, page: b.page, bbox: point(b.bbox), order: b.order, confidence: b.confidence, needs_review: b.needsReview, reason: b.reason })),
    })),
    numbering_observations: d.observations.map((o) => ({ kind: o.kind, block_id: o.headingId, printed: o.printed, expected: o.expected, message: o.message })),
    processing: {
      ai: { model: d.processing.ai.model, asked: d.processing.ai.asked, changed: d.processing.ai.changed, skipped: d.processing.ai.skipped, limit: d.processing.ai.limit, failed: d.processing.ai.failed },
      chunks: { count: d.processing.chunks.chunks, retried: d.processing.chunks.retried, failures: d.processing.chunks.failures.map((f) => ({ chunk: f.chunk, from_page: f.from, to_page: f.to, attempts: f.attempts, reason: f.reason })) },
      flag_below: d.processing.flagBelow, flagged: d.processing.flagged,
      learned: d.processing.learned.map((x) => ({ lesson_id: x.lessonId, block_id: x.blockId, verdict: x.verdict, level: x.level })),
      type_profile: d.processing.typeProfile ? { code: d.processing.typeProfile.code, version: d.processing.typeProfile.version, doc_type: d.processing.typeProfile.docType } : null,
    },
  };
}

const validation = (v: StructureAnswer['validation']): Record<string, unknown> => ({
  status: v.status, attempts: v.attempts, reason: v.reason,
  checks: v.checks.map((c) => ({ attempt: c.attempt, check: c.check, passed: c.passed, problems: c.problems.map((p) => ({ where: p.where, problem: p.problem })) })),
});

const review = (r: StructureAnswer['review']): Record<string, unknown> => ({
  required: r.required, reason: r.reason, threshold: r.threshold, node_count: r.nodeCount, flag_count: r.flagCount, truncated: r.truncated,
  flags: r.flags.map((f) => ({ flag_id: f.flagId, kind: f.kind, node_id: f.nodeId, what: f.what, page: f.page, bbox: f.bbox ? point(f.bbox) : null, confidence: f.confidence })),
});

const generated = (g: StructureAnswer['generated']): Record<string, unknown> | null => (g ? { structure_version: g.number, requested_by: g.requestedBy, scope: g.scope.kind, from_page: g.scope.fromPage, to_page: g.scope.toPage, section_id: g.scope.sectionId, profile: g.profile, model: g.model, created_at: g.createdAt.toISOString() } : null);

export class StructuredOutputDto {
  static toAccepted(a: RegenerateAccepted): Record<string, unknown> {
    return { job_id: a.jobId, state: a.state, structure_version: a.structureVersion, scope: a.scope.kind, from_page: a.scope.fromPage, to_page: a.scope.toPage, section_id: a.scope.sectionId, model: a.model };
  }

  static toStructure(a: StructureAnswer): Record<string, unknown> {
    const d = a.document;
    if (a.content !== null) return { format: a.format, schema_version: a.schemaVersion, document_id: d.document.id, version: d.document.version, content: a.content, generated: generated(a.generated), validation: validation(a.validation), review: review(a.review) };
    return { format: a.format, schema_version: a.schemaVersion, ...document(d), generated: generated(a.generated), validation: validation(a.validation), review: review(a.review) };
  }
}
