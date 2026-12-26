/**
 * @file    question-answering.service.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The question answering over a document. In plain words: answers a question in words only from the document, each answer with the page and section it rests on; when the answer is not there it says so plainly; the question and the answer are recorded for audit as a digest, never as text.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/services/question-answering.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-005
 * @ac       AC-INS-19, AC-INS-20, AC-INS-21, AC-INS-22, AC-INS-23, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04
 * @contract API-CNT-12
 * @subtask  ST-INS01-005-BE-02
 */


import { createHash } from 'node:crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { BoundingBox } from '../extraction/content-model';
import { NOT_TIED, tally, tied } from '../insights/grounding';
import type { Grounding } from '../insights/grounding';
import type { QuestionModelPort, QuestionPassage } from '../insights/question-model';
import type { AiMaskingService } from './ai-masking.service';
import { questionRequest } from '../insights/question-request';
import { refusing } from './content-refusal';
import type { LayoutAnalysisService } from './layout-analysis.service';
import type { StructuredOutputService } from './structured-output.service';

const TEXT_BLOCKS = new Set(['paragraph', 'list', 'caption', 'footnote', 'title']);
export const REVIEW_BELOW = 0.6;
export const NOT_THERE = 'the document does not contain the answer to this question';
export interface Source { page: number; sectionId: string | null; blockId: string; bbox: BoundingBox; start: number; end: number; text: string }
export interface Answer { documentId: string; version: number; question: string; answered: boolean; answer: string | null; reason: string | null; language: string | null; confidence: number; needsReview: boolean; sources: Source[]; note: string | null; grounding: Grounding; generatedBy: 'ai'; model: string; generatedAt: Date }
const digest = (t: string): string => createHash('sha256').update(t).digest('hex').slice(0, 16);

/**
 * QuestionAnsweringService
 * Holds the business rules of the story.
 * In plain words: answers a question only from the document, with the page and the section of each source.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-005; contract API-CNT-12
 * @story    US-INS01-005
 * @contract API-CNT-12
 * @ac       AC-INS-19, AC-INS-20, AC-INS-21, AC-INS-22, AC-INS-23
 * @owasp   A01 AC-SEC-INS-01
 * @owasp   A03 AC-SEC-INS-02
 * @owasp   A09 AC-SEC-INS-04
 */
export class QuestionAnsweringService {
  constructor(
    private readonly model: QuestionModelPort,
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly structure: Pick<StructuredOutputService, 'getContentStructure'>,
    private readonly audit: AuditPort,
    private readonly masking?: Pick<AiMaskingService, 'guard'>,
  ) {}

  /** @contract API-CNT-12 @ac AC-INS-19, AC-INS-20, AC-INS-21, AC-INS-22, AC-INS-23 */
  async askDocument(caller: Caller, params: unknown, input: unknown): Promise<Answer> {
    const l = await this.layout.getContentLayout(caller, params, {});   // access, tenant, validation of the path and a readable file are checked here
    return refusing(this.audit, caller, async () => {
      const q = questionRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      const doc = (await this.structure.getContentStructure(caller, params, {})).document;
      const where = new Map(doc.sections.flatMap((s) => s.blocks.map((b) => [b.blockId, { b, section: s.sectionId }] as const)));
      const passages: QuestionPassage[] = [...where.values()].filter(({ b }) => TEXT_BLOCKS.has(b.type) && b.text.trim()).map(({ b }) => ({ id: b.blockId, page: b.page, text: b.text }));
      const base = { documentId: l.documentId, version: l.version, question: q.question, language: q.language, generatedBy: 'ai' as const, model: this.model.id, generatedAt: new Date() };
      const none = (reason: string, note: string | null = null): Answer => ({ ...base, answered: false, answer: null, reason, confidence: 0, needsReview: true, sources: [], note, grounding: { checked: 0, dropped: 0 } });
      let result: Answer;
      if (passages.length === 0) result = none(NOT_THERE, 'there is no readable text in the document');
      else {
        try {
          const r = await (this.masking ? this.masking.guard(this.model, caller, 'ask_document') : this.model).answer({ question: q.question, language: q.language, passages });
          const sources = r.evidence.flatMap((e): Source[] => { const w = where.get(e.passageId); return w && tied(w.b.text, e.start, e.end, e.text) ? [{ page: w.b.page, sectionId: w.section, blockId: w.b.blockId, bbox: w.b.bbox, start: e.start, end: e.end, text: e.text }] : []; });
          const confidence = Math.max(0, Math.min(1, Math.round(r.confidence * 100) / 100));
          result = r.answered && r.answer.trim() && sources.length > 0   // only from the document: an answer with no source is not an answer
            ? { ...base, answered: true, answer: r.answer.trim(), reason: null, confidence, needsReview: confidence < REVIEW_BELOW, sources, note: sources.length < r.evidence.length ? NOT_TIED : q.language ? 'the stand-in model answers in the language of the document' : null, grounding: tally(r.evidence.length, sources.length) }
            : { ...none(NOT_THERE, r.answered && r.evidence.length > 0 && sources.length === 0 ? NOT_TIED : null), grounding: tally(r.evidence.length, sources.length) };
        } catch (e) {
          result = none('the model could not answer', `the model could not answer: ${(e as Error).message || 'it failed'}`);
        }
      }
      await this.audit.write({ actorId: caller.userId, action: 'document.question_asked', tenantId: caller.tenantId, result: 'success', targetId: l.documentId, detail: { operation: 'question', model: this.model.id, answered: result.answered, sources: result.sources.length, question_length: q.question.length, question_digest: digest(q.question), answer_digest: result.answer ? digest(result.answer) : null } });
      return result;
    });
  }
}
