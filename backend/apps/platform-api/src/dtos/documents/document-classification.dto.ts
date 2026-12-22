/**
 * @file    document-classification.dto.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The answer shapes of the insights routes. In plain words: one response shape per contract, with the names of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/document-classification.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-001
 * @ac       AC-INS-02, AC-INS-03
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-001-BE-04
 */


import type { InsightRequestAccepted, InsightsAnswer } from '@pdf/documents';

export const DocumentClassificationDto = {
  toInsights(a: InsightsAnswer): Record<string, unknown> {
    const k = a.classification, m = a.summary, n = a.entities, t = a.translation, p = a.keyPoints, r = a.rewrite;
    return {
      document_id: a.documentId, version: a.version, tasks: a.tasks,
      classification: k ? { model: k.model, min_confidence: Math.round(k.minConfidence * 100), status: k.classification.status, type: k.classification.type, category: k.classification.category, confidence: k.classification.confidence, needs_review: k.classification.needsReview, reason: k.classification.reason, alternatives: k.classification.alternatives.map((s) => ({ type: s.type, category: s.category, confidence: s.confidence })), generated_by: k.classification.generatedBy, generated_at: k.classification.generatedAt.toISOString() } : null,
      summary: m ? { scope: m.scope, pages: m.pages, section_id: m.sectionId, length: m.length, audience: m.audience, text: m.text, sentences: m.sentences.map((s) => ({ text: s.text, page: s.page, block_id: s.blockId, section_id: s.sectionId, bbox: { ...s.bbox }, start: s.start, end: s.end })), sections: m.sections, confidence: m.confidence, needs_review: m.needsReview, note: m.note, grounding: { ...m.grounding }, generated_by: m.generatedBy, model: m.model, generated_at: m.generatedAt.toISOString() } : null,
      entities: n ? { kinds: n.kinds, flag_below: Math.round(n.flagBelow * 100), flagged: n.flagged, truncated: n.truncated, note: n.note, grounding: { ...n.grounding }, model: n.model, generated_by: n.generatedBy, generated_at: n.generatedAt.toISOString(), entities: n.entities.map((e) => ({ entity_id: e.id, kind: e.kind, text: e.text, normalized: e.normalized, page: e.page, block_id: e.blockId, section_id: e.sectionId, bbox: { ...e.bbox }, start: e.start, end: e.end, confidence: e.confidence, needs_review: e.needsReview, group_id: e.groupId })), groups: n.groups.map((g) => ({ group_id: g.id, kind: g.kind, canonical: g.canonical, entity_ids: g.entityIds, variants: g.variants })) } : null,
      rewrite: r ? { scope: r.scope, pages: r.pages, section_id: r.sectionId, level: r.level, rewrite: r.rewrite, original_unchanged: r.originalUnchanged, original: { document_id: r.original.documentId, version: r.original.version, section_ids: r.original.sectionIds }, units: r.units, truncated: r.truncated, readability: r.readability ? { words_per_sentence_before: r.readability.before, words_per_sentence_after: r.readability.after } : null, confidence: r.confidence, needs_review: r.needsReview, note: r.note, generated_by: r.generatedBy, model: r.model, generated_at: r.generatedAt.toISOString(), sections: r.sections.map((s) => ({ section_id: s.sectionId, parent_id: s.parentId, level: s.level, number: s.number, source_title: s.sourceTitle, title: s.title, blocks: s.blocks.map((b) => ({ block_id: b.blockId, type: b.type, order: b.order, page: b.page, bbox: { ...b.bbox }, source_text: b.sourceText, text: b.text })) })) } : null,
      key_points: p ? { kinds: p.kinds, counts: p.counts, flag_below: Math.round(p.flagBelow * 100), flagged: p.flagged, truncated: p.truncated, note: p.note, grounding: { ...p.grounding }, disclaimer: p.disclaimer, model: p.model, generated_by: p.generatedBy, generated_at: p.generatedAt.toISOString(), items: p.items.map((i) => ({ item_id: i.id, kind: i.kind, text: i.text, page: i.page, section_id: i.sectionId, clause: i.clause, block_id: i.blockId, bbox: { ...i.bbox }, start: i.start, end: i.end, confidence: i.confidence, needs_review: i.needsReview, date: i.date, date_text: i.dateText, period_days: i.periodDays })) } : null,
      translation: t ? { scope: t.scope, pages: t.pages, section_id: t.sectionId, target_language: t.targetLanguage, machine_produced: t.machineProduced, status: t.status, original: { document_id: t.original.documentId, version: t.original.version, section_ids: t.original.sectionIds }, units: t.units, structure_preserved: t.structurePreserved, truncated: t.truncated, confidence: t.confidence, needs_review: t.needsReview, note: t.note, generated_by: t.generatedBy, model: t.model, generated_at: t.generatedAt.toISOString(), sections: t.sections.map((s) => ({ section_id: s.sectionId, parent_id: s.parentId, level: s.level, number: s.number, source_title: s.sourceTitle, title: s.title, blocks: s.blocks.map((b) => ({ block_id: b.blockId, type: b.type, order: b.order, page: b.page, bbox: { ...b.bbox }, source_text: b.sourceText, text: b.text })) })) } : null,
    };
  },
  toAccepted(r: InsightRequestAccepted): Record<string, unknown> {
    return { job_id: r.jobId, tasks: r.tasks };
  },
};
