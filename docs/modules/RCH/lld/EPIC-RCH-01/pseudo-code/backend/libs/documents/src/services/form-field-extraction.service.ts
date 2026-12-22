/**
 * @file    form-field-extraction.service.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * The form fields of one document. In plain words: reads the caller's own document and lists the fields of its fillable form (AcroForm and XFA) with name, type, value, whether each is empty, required or read-only, its choices, page and place; says so when the document has no form.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/services/form-field-extraction.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-003, US-RCH01-004, US-RCH01-007
 * @ac       AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13, AC-RCH-14, AC-RCH-15, AC-RCH-16, AC-RCH-17, AC-RCH-26, AC-RCH-27, AC-RCH-28, AC-RCH-29
 * @contract API-CNT-05
 * @subtask  ST-RCH01-003-BE-01
 */


import type { FieldRule } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { refusing } from './content-refusal';
import type { DocumentStoragePort } from '../document-ports';
import { FIELD_TYPES } from '../forms/form-model';
import type { FormField, FormRead } from '../forms/form-model';
import { readForm } from '../forms/form-reader';
import { NO_ANNOTATIONS_NOTE, readAnnotations } from '../annotations/annotation-reader';
import { withMarkedText } from '../annotations/marked-text';
import type { MarkedAnnotation } from '../annotations/marked-text';
import { DEFAULT_PAIR_FLAG, MAX_LABELS, MAX_LABEL_CHARS, findPairs, normalLabel } from '../pairs/key-value-pairs';
import type { KeyValuePair } from '../pairs/key-value-pairs';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { parsePages } from '../structuring/regeneration';
import type { LayoutAnalysisService } from './layout-analysis.service';

export const FIELD_QUERY: Readonly<Record<string, FieldRule>> = {
  type: { type: 'string', min: 1, max: 10, pattern: new RegExp(`^(${FIELD_TYPES.join('|')})$`), optional: true },
  pages: { type: 'string', min: 1, max: 12, optional: true },
  empty: { type: 'string', min: 1, max: 5, pattern: /^(true|false)$/, optional: true },
  labels: { type: 'string', min: 1, max: 1000, optional: true },
  category: { type: 'string', min: 1, max: 10, pattern: /^(comment|markup|drawing|stamp|attachment|other)$/, optional: true },
  flag_below: { type: 'string', min: 1, max: 3, pattern: /^(100|[1-9]?\d)$/, optional: true },
};
export const NO_FORM_NOTE = 'the document has no form fields';
export const NO_PAIRS_NOTE = 'no key-value pair was found in the document';
export interface FormSummary { type: FormRead['type']; fieldCount: number; emptyCount: number; requiredCount: number }
export interface FieldAnswer { documentId: string; version: number; form: FormSummary; fields: FormField[]; note: string | null; problems: string[]; pairs: KeyValuePair[]; pairNote: string | null; pairsFlagged: number; pairsFlagBelow: number; missingLabels: string[]; annotations: MarkedAnnotation[]; annotationNote: string | null; annotationsTruncated: boolean }

/**
 * FormFieldExtractionService
 * Holds the business rules of the story.
 * In plain words: finds the fillable form fields of a document and gives them.
 *
 * @rtm      epic EPIC-RCH-01; stories US-RCH01-003; contracts API-CNT-05
 * @story    US-RCH01-003, US-RCH01-004
 * @contract API-CNT-05
 * @ac       AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13, AC-RCH-14, AC-RCH-15, AC-RCH-16, AC-RCH-17
 */
export class FormFieldExtractionService {
  constructor(
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly documents: Pick<SingleFileUploadRepository, 'find'>,
    private readonly storage: Pick<DocumentStoragePort, 'read'>,
    private readonly audit?: Pick<AuditPort, 'write'>,
  ) {}

  /** @contract API-CNT-05 @ac AC-RCH-10, AC-RCH-11, AC-RCH-12, AC-RCH-13, AC-RCH-14, AC-RCH-15, AC-RCH-16, AC-RCH-17, AC-RCH-26, AC-RCH-27, AC-RCH-28, AC-RCH-29 */
  async getContentFields(caller: Caller, params: unknown, query: unknown): Promise<FieldAnswer> {
    const q = (query ?? {}) as { type?: string; pages?: string; empty?: string; labels?: string; flag_below?: string; category?: string };
    const l = await this.layout.getContentLayout(caller, params, q, FIELD_QUERY);   // access, tenant, validation and a readable file are checked here
    return refusing(this.audit, caller, async () => {
      const range = q.pages === undefined ? null : parsePages(q.pages, l.pageCount);
      if (typeof range === 'string') throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'pages', problem: range }] });
      const wanted = labelsOf(q.labels);
      const flagBelow = q.flag_below === undefined ? DEFAULT_PAIR_FLAG : Number(q.flag_below) / 100;
      const allPairs = findPairs(l.pages, flagBelow, wanted).pairs;
      const pairs = allPairs.filter((p) => (!wanted.length || p.wanted) && (!range || (p.page >= range[0] && p.page <= range[1])));
      const found = new Set(allPairs.filter((p) => p.wanted).map((p) => normalLabel(p.label)));
      const doc = await this.documents.find(caller.tenantId, l.documentId);
      if (!doc) throw new Error('NOT_FOUND');
      const bytes = await this.storage.read(caller.tenantId, doc.repairedStorageKey ?? doc.storageKey);
      const form = readForm(bytes);
      const read = readAnnotations(bytes);
      const marked = withMarkedText(read.annotations, l.pages);
      const annotations = marked.filter((a) => (!q.category || a.category === q.category) && (!range || (a.page >= range[0] && a.page <= range[1])));
      const fields = form.fields.filter((f) => (!q.type || f.type === q.type) && (q.empty === undefined || f.empty === (q.empty === 'true')) && (!range || (f.page !== null && f.page >= range[0] && f.page <= range[1])));
      return {
        documentId: l.documentId, version: l.version, fields, problems: form.problems,
        form: { type: form.type, fieldCount: form.fields.length, emptyCount: form.fields.filter((f) => f.empty).length, requiredCount: form.fields.filter((f) => f.required).length },
        note: form.type === 'none' || form.fields.length === 0 ? NO_FORM_NOTE : null,
        annotations, annotationsTruncated: read.truncated, annotationNote: marked.length === 0 ? NO_ANNOTATIONS_NOTE : annotations.length === 0 ? 'no annotation was found for these pages or this category' : null,
        pairs, pairsFlagged: pairs.filter((p) => p.needsReview).length, pairsFlagBelow: flagBelow, missingLabels: wanted.filter((w) => !found.has(normalLabel(w))),
        pairNote: allPairs.length === 0 ? NO_PAIRS_NOTE : pairs.length === 0 ? 'no key-value pair was found for these pages or labels' : null,
      };
    });
  }
}

/** The labels named in the query: comma separated, at most 20, each at most 48 characters. */
function labelsOf(raw: string | undefined): string[] {
  if (raw === undefined) return [];
  const list = raw.split(',').map((x) => x.trim()).filter(Boolean);
  const bad = list.length === 0 ? 'name at least one label' : list.length > MAX_LABELS ? `at most ${MAX_LABELS} labels` : list.some((x) => x.length > MAX_LABEL_CHARS) ? `each label at most ${MAX_LABEL_CHARS} characters` : null;
  if (bad) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'labels', problem: bad }] });
  return list;
}
