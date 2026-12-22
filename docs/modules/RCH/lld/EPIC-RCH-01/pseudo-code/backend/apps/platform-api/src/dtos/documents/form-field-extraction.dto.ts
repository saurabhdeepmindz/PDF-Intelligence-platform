/**
 * @file    form-field-extraction.dto.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * The shape of the form fields answer. In plain words: the form summary and every field with its type, value, empty flag, flags, choices, page and place.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/form-field-extraction.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-003
 * @ac       AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13
 * @contract API-CNT-05
 * @subtask  ST-RCH01-003-BE-04
 */


import type { FieldAnswer } from '@pdf/documents';

export const FormFieldExtractionDto = {
  toFields(a: FieldAnswer): Record<string, unknown> {
    return {
      document_id: a.documentId, version: a.version, note: a.note, problems: a.problems,
      annotation_note: a.annotationNote, annotations_truncated: a.annotationsTruncated,
      annotations: a.annotations.map((n) => ({ annotation_id: n.id, subtype: n.subtype, category: n.category, page: n.page, bbox: n.bbox ? { ...n.bbox } : null, quads: n.quads.map((q) => ({ ...q })), contents: n.contents, author: n.author, subject: n.subject, modified: n.modified, in_reply_to: n.inReplyTo, hidden: n.hidden, marked_text: n.markedText, marked_block_ids: n.markedBlockIds, source: n.source })),
      pair_note: a.pairNote, pairs_flagged: a.pairsFlagged, pairs_flag_below: a.pairsFlagBelow, missing_labels: a.missingLabels,
      pairs: a.pairs.map((p) => ({ pair_id: p.id, label: p.label, value: p.value, page: p.page, pattern: p.pattern, bbox: { ...p.bbox }, label_bbox: { ...p.labelBbox }, confidence: p.confidence, needs_review: p.needsReview, reason: p.reason, wanted: p.wanted })),
      form: { type: a.form.type, field_count: a.form.fieldCount, empty_count: a.form.emptyCount, required_count: a.form.requiredCount },
      fields: a.fields.map((f) => ({
        field_id: f.id, name: f.name, kind: f.kind, type: f.type, value: f.value, values: f.values, checked: f.checked, default_value: f.defaultValue, empty: f.empty, required: f.required, read_only: f.readOnly,
        multiline: f.multiline, protected: f.protectedValue, signed: f.signed, max_length: f.maxLength, options: f.options.map((o) => ({ value: o.value, label: o.label })), page: f.page, bbox: f.bbox ? { x: f.bbox.x, y: f.bbox.y, width: f.bbox.width, height: f.bbox.height } : null,
      })),
    };
  },
};
