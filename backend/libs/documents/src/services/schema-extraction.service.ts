/**
 * @file    schema-extraction.service.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The data extraction to a schema. In plain words: fills the values the caller asked for from the document, each with a pointer to its source; a value that is not found stays empty with a reason, and every value is checked against the schema before it is returned.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/services/schema-extraction.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-004
 * @ac       AC-INS-14, AC-INS-15, AC-INS-16, AC-INS-17, AC-INS-18, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04
 * @contract API-CNT-11
 * @subtask  ST-INS01-004-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { BoundingBox } from '../extraction/content-model';
import { NOT_TIED, tally, tied } from '../insights/grounding';
import type { Grounding } from '../insights/grounding';
import type { ExtractionModelPort, ExtractionPassage, FoundValue } from '../insights/extraction-model';
import { checkValue, extractionRequest } from '../insights/extraction-schema';
import type { ExtractionRequest, FieldSpec, Value, ValueType } from '../insights/extraction-schema';
import { refusing } from './content-refusal';
import type { LayoutAnalysisService } from './layout-analysis.service';
import type { StructuredOutputService } from './structured-output.service';

const TEXT_BLOCKS = new Set(['paragraph', 'list', 'caption', 'footnote', 'title']);
export interface Citation { page: number; blockId: string; sectionId: string | null; bbox: BoundingBox; start: number; end: number; text: string }
export interface ExtractedField { name: string; type: ValueType; value: Value | null; status: 'found' | 'not_found' | 'rejected'; reason: string | null; confidence: number; needsReview: boolean; citation: Citation | null }
export interface ExtractionResult { documentId: string; version: number; model: string; flagBelow: number; valid: boolean; missingRequired: string[]; flagged: number; note: string | null; grounding: Grounding; fields: ExtractedField[]; generatedBy: 'ai'; generatedAt: Date }

/**
 * SchemaExtractionService
 * Holds the business rules of the story.
 * In plain words: answers a schema with the values of the document, never inventing one.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-004; contract API-CNT-11
 * @story    US-INS01-004
 * @contract API-CNT-11
 * @ac       AC-INS-14, AC-INS-15, AC-INS-16, AC-INS-17, AC-INS-18
 * @owasp   A01 AC-SEC-INS-01
 * @owasp   A03 AC-SEC-INS-02
 * @owasp   A09 AC-SEC-INS-04
 */
export class SchemaExtractionService {
  constructor(
    private readonly model: ExtractionModelPort,
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly structure: Pick<StructuredOutputService, 'getContentStructure'>,
    private readonly audit: AuditPort,
  ) {}

  /** @contract API-CNT-11 @ac AC-INS-14, AC-INS-15, AC-INS-16, AC-INS-17, AC-INS-18 */
  async createSchemaExtraction(caller: Caller, params: unknown, input: unknown): Promise<ExtractionResult> {
    const l = await this.layout.getContentLayout(caller, params, {});   // access, tenant, validation of the path and a readable file are checked here
    return refusing(this.audit, caller, async () => {
      const request = extractionRequest(input);
      if (Array.isArray(request)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: request });
      const doc = (await this.structure.getContentStructure(caller, params, {})).document;
      const where = new Map(doc.sections.flatMap((s) => s.blocks.map((b) => [b.blockId, { b, section: s.sectionId }] as const)));
      const passages: ExtractionPassage[] = [...where.values()].filter(({ b }) => TEXT_BLOCKS.has(b.type) && b.text.trim()).map(({ b }) => ({ id: b.blockId, page: b.page, text: b.text }));
      const { found, note, untied, grounding } = await this.read(request, passages);
      const fields = request.fields.map((f): ExtractedField => this.fill(f, found.get(f.name), where, request.flagBelow, untied.has(f.name) ? NOT_TIED : note));
      const missingRequired = request.required.filter((n) => fields.find((f) => f.name === n)!.value === null);
      const result: ExtractionResult = { documentId: l.documentId, version: l.version, model: this.model.id, flagBelow: request.flagBelow, valid: missingRequired.length === 0, missingRequired, flagged: fields.filter((f) => f.needsReview).length, note, grounding, fields, generatedBy: 'ai', generatedAt: new Date() };
      await this.audit.write({ actorId: caller.userId, action: 'document.extracted', tenantId: caller.tenantId, result: 'success', targetId: l.documentId, detail: { operation: 'extraction', model: this.model.id, fields: fields.length, found: fields.filter((f) => f.value !== null).length, valid: result.valid } });
      return result;
    });
  }

  private async read(request: ExtractionRequest, passages: ExtractionPassage[]): Promise<{ found: Map<string, FoundValue>; note: string | null; untied: Set<string>; grounding: Grounding }> {
    const empty = { untied: new Set<string>(), grounding: { checked: 0, dropped: 0 } };
    if (passages.length === 0) return { found: new Map(), note: 'there is no readable text to read values from', ...empty };
    try {
      const names = new Set(request.fields.map((f) => f.name)), text = new Map(passages.map((p) => [p.id, p.text] as const));
      const r = await this.model.extract({ passages, fields: request.fields });
      const asked = r.values.filter((v) => names.has(v.field) && text.has(v.passageId));
      const kept = asked.filter((v) => tied(text.get(v.passageId)!, v.start, v.end, v.raw));
      return { found: new Map(kept.map((v) => [v.field, v] as const)), note: null, untied: new Set(asked.filter((v) => !kept.includes(v)).map((v) => v.field)), grounding: tally(asked.length, kept.length) };
    } catch (e) {
      return { found: new Map(), note: `the model could not answer: ${(e as Error).message || 'it failed'}`, ...empty };
    }
  }

  /** One value: the empty one with its reason when nothing was found, the typed one when it fits the schema, the empty one with the reason when it does not. */
  private fill(f: FieldSpec, v: FoundValue | undefined, where: Map<string, { b: { page: number; blockId: string; bbox: BoundingBox }; section: string | null }>, flagBelow: number, note: string | null): ExtractedField {
    const base = { name: f.name, type: f.type };
    if (!v) return { ...base, value: null, status: 'not_found', reason: note ?? 'the document does not contain this value', confidence: 0, needsReview: true, citation: null };
    const w = where.get(v.passageId)!;
    const confidence = Math.max(0, Math.min(1, Math.round(v.confidence * 100) / 100));
    const citation: Citation = { page: w.b.page, blockId: w.b.blockId, sectionId: w.section, bbox: w.b.bbox, start: v.start, end: v.end, text: v.raw };
    const checked = checkValue(f, v.raw);
    if ('reason' in checked) return { ...base, value: null, status: 'rejected', reason: `found "${v.raw.slice(0, 60)}", but ${checked.reason}`, confidence, needsReview: true, citation };
    return { ...base, value: checked.value, status: 'found', reason: null, confidence, needsReview: confidence < flagBelow, citation };
  }
}
