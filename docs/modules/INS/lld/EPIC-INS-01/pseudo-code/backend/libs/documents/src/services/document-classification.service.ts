/**
 * @file    document-classification.service.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The business rules of document classification. In plain words: the model chooses one of the tenant's types with a confidence; a document that fits none or scores low is called unclassified and flagged for a person.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/services/document-classification.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-INS01-001
 * @ac       AC-INS-01, AC-INS-02, AC-INS-03, AC-INS-04, AC-SEC-INS-04
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-001-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { LaidPage } from '../extraction/layout-analysis.policy';
import type { ClassifierPort, TypeDefinition, TypeScore } from '../insights/classification-model';
import { DEFAULT_MIN_CONFIDENCE, isProblems, typesFromQuery } from '../insights/type-definitions';

const MAX_PAGES = 20, MAX_CHARS = 100_000;
export interface Classification { status: 'classified' | 'unclassified'; type: string | null; category: string | null; confidence: number; needsReview: boolean; reason: string | null; alternatives: TypeScore[]; generatedBy: 'ai'; generatedAt: Date }
export interface ClassificationAnswer { model: string; minConfidence: number; classification: Classification }

/** The text the model reads: the first pages in reading order, and the first lines of page one (the title). */
function readable(pages: readonly LaidPage[]): { text: string; firstLines: string[] } {
  const parts = pages.slice(0, MAX_PAGES).flatMap((p) => p.blocks.map((b) => b.text.trim()).filter(Boolean));
  return { text: parts.join('\n').slice(0, MAX_CHARS), firstLines: (pages[0]?.blocks ?? []).slice(0, 5).map((b) => b.text.trim()).filter(Boolean) };
}

/**
 * DocumentClassificationService
 * Holds the business rules of the story.
 * In plain words: chooses the type of a document from the types the tenant names.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-001; contracts API-CNT-09, API-CNT-10
 * @story    US-INS01-001
 * @contract API-CNT-09
 * @ac       AC-INS-01, AC-INS-02, AC-INS-03, AC-INS-04
 * @owasp   A09 AC-SEC-INS-04
 */
export class DocumentClassificationService {
  constructor(private readonly model: ClassifierPort, private readonly audit: Pick<AuditPort, 'write'>) {}

  /** @contract API-CNT-09 @ac AC-INS-01, AC-INS-02, AC-INS-03, AC-INS-04 */
  async classify(caller: Caller, documentId: string, pages: readonly LaidPage[], q: { types?: string; min_confidence?: string }): Promise<ClassificationAnswer> {
    const types = typesFromQuery(q.types);
    if (isProblems(types)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: types });
    const minConfidence = q.min_confidence === undefined ? DEFAULT_MIN_CONFIDENCE : Number(q.min_confidence) / 100;
    const { text, firstLines } = readable(pages);
    const classification = await this.choose(types, text, firstLines, minConfidence);
    await this.audit.write({ actorId: caller.userId, action: 'document.classified', tenantId: caller.tenantId, result: 'success', targetId: documentId, detail: { operation: 'insights', status: classification.status, model: this.model.id, types: types.length } });
    return { model: this.model.id, minConfidence, classification };
  }

  private async choose(types: TypeDefinition[], text: string, firstLines: string[], minConfidence: number): Promise<Classification> {
    const base = { generatedBy: 'ai' as const, generatedAt: new Date(), type: null, category: null, alternatives: [] as TypeScore[] };
    if (!text.trim()) return { ...base, status: 'unclassified', confidence: 0, needsReview: true, reason: 'the document has no readable text to classify' };
    try {
      const { scores } = await this.model.classify({ types, text, firstLines });
      const best = scores[0];
      const alternatives = scores.slice(1, 4).filter((s) => s.confidence > 0);
      if (!best || best.confidence <= 0) return { ...base, status: 'unclassified', confidence: 0, needsReview: true, reason: 'the document fits none of the defined types' };
      if (best.confidence < minConfidence) return { ...base, status: 'unclassified', confidence: best.confidence, needsReview: true, reason: `the best type scored ${Math.round(best.confidence * 100)}%, below the limit of ${Math.round(minConfidence * 100)}%`, alternatives: [best, ...alternatives] };
      return { ...base, status: 'classified', type: best.type, category: best.category, confidence: best.confidence, needsReview: false, reason: null, alternatives };
    } catch (e) {
      return { ...base, status: 'unclassified', confidence: 0, needsReview: true, reason: `the model could not answer: ${(e as Error).message || 'it failed'}` };
    }
  }
}
