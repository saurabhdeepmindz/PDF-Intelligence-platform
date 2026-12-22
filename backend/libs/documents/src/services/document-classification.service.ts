/**
 * @file    document-classification.service.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The business rules of document classification. In plain words: the tenant names its types, the model chooses one with a confidence, a document that fits none or scores low is called unclassified and flagged for a person, and a request can be queued to be kept.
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
 * @ac       AC-INS-01, AC-INS-02, AC-INS-03, AC-INS-04, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04
 * @contract API-CNT-09, API-CNT-10
 * @subtask  ST-INS01-001-BE-02
 */


import type { FieldRule } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { TenantStatusPort } from '../document-ports';
import type { LaidPage } from '../extraction/layout-analysis.policy';
import { DEFAULT_MIN_CONFIDENCE, isProblems, typesFromBody, typesFromQuery } from '../insights/type-definitions';
import type { Problem } from '../insights/type-definitions';
import type { ClassifierPort, TypeDefinition, TypeScore } from '../insights/classification-model';
import type { DocumentOperationsRepository } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { refusing } from './content-refusal';
import type { LayoutAnalysisService } from './layout-analysis.service';
import { OperationSupport } from './operation-support';
import type { OperationAccepted } from './operation-support';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_PAGES = 20, MAX_CHARS = 100_000, TASKS = ['classification'] as const;
const PERCENT = /^(100|[1-9]?\d)$/;
export const INSIGHT_QUERY: Readonly<Record<string, FieldRule>> = {
  types: { type: 'string', min: 1, max: 1500, optional: true },
  min_confidence: { type: 'string', min: 1, max: 3, pattern: PERCENT, optional: true },
};
export interface ClassificationAnswer {
  documentId: string; version: number; model: string; minConfidence: number;
  classification: { status: 'classified' | 'unclassified'; type: string | null; category: string | null; confidence: number; needsReview: boolean; reason: string | null; alternatives: TypeScore[]; generatedBy: 'ai'; generatedAt: Date };
}
export interface InsightRequestAccepted extends OperationAccepted { tasks: string[] }

/** The text the model reads: the first pages in reading order, and the first lines of page one (the title). */
function readable(pages: readonly LaidPage[]): { text: string; firstLines: string[] } {
  const parts = pages.slice(0, MAX_PAGES).flatMap((p) => p.blocks.map((b) => b.text.trim()).filter(Boolean));
  return { text: parts.join('\n').slice(0, MAX_CHARS), firstLines: (pages[0]?.blocks ?? []).slice(0, 5).map((b) => b.text.trim()).filter(Boolean) };
}

/**
 * DocumentClassificationService
 * Holds the business rules of the story.
 * In plain words: chooses the type of a document from the types the tenant names, and queues a request to keep the result.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-001; contracts API-CNT-09, API-CNT-10
 * @story    US-INS01-001
 * @contract API-CNT-09, API-CNT-10
 * @ac       AC-INS-01, AC-INS-02, AC-INS-03, AC-INS-04
 * @owasp   A01 AC-SEC-INS-01
 * @owasp   A03 AC-SEC-INS-02
 * @owasp   A09 AC-SEC-INS-04
 */
export class DocumentClassificationService {
  private readonly gate: OperationSupport;

  constructor(
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly model: ClassifierPort,
    operations: DocumentOperationsRepository,
    private readonly documents: Pick<SingleFileUploadRepository, 'find'>,
    tenants: TenantStatusPort,
    private readonly audit: AuditPort,
    idempotency: IdempotencyPort,
  ) {
    this.gate = new OperationSupport(operations, tenants, audit, idempotency);
  }

  /** @contract API-CNT-09 @ac AC-INS-01, AC-INS-02, AC-INS-03, AC-INS-04 */
  async getContentInsights(caller: Caller, params: unknown, query: unknown): Promise<ClassificationAnswer> {
    const q = (query ?? {}) as { types?: string; min_confidence?: string };
    const l = await this.layout.getContentLayout(caller, params, q, INSIGHT_QUERY);   // access, tenant, validation and a readable file are checked here
    return refusing(this.audit, caller, async () => {
      const types = typesFromQuery(q.types);
      if (isProblems(types)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: types });
      const minConfidence = q.min_confidence === undefined ? DEFAULT_MIN_CONFIDENCE : Number(q.min_confidence) / 100;
      const { text, firstLines } = readable(l.pages);
      const classification = await this.choose(types, text, firstLines, minConfidence);
      await this.audit.write({ actorId: caller.userId, action: 'document.classified', tenantId: caller.tenantId, result: 'success', targetId: l.documentId, detail: { operation: 'insights', status: classification.status, model: this.model.id, types: types.length } });
      return { documentId: l.documentId, version: l.version, model: this.model.id, minConfidence, classification };
    });
  }

  /** @contract API-CNT-10 @ac AC-INS-01, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04 */
  async createInsightRequest(caller: Caller, documentId: string, input: unknown, key?: string): Promise<InsightRequestAccepted> {
    await this.gate.allowed(caller, 'insight');
    return this.gate.once(caller, 'insight', key, async () => {
      const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
      if (!doc) throw await this.gate.refused(caller, 'insight', 'NOT_FOUND');
      const body = await this.gate.checked(caller, 'insight', () => bodyOf(input));
      const done = await this.gate.queue(caller, 'insight', [doc.id], { tasks: body.tasks, types: body.types, min_confidence: body.minConfidence }, { tasks: body.tasks, types: body.types.length });
      return { ...done, tasks: body.tasks };
    });
  }

  private async choose(types: TypeDefinition[], text: string, firstLines: string[], minConfidence: number): Promise<ClassificationAnswer['classification']> {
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
function bodyOf(input: unknown): { tasks: string[]; types: TypeDefinition[]; minConfidence: number } {
  const fail = (fields: Problem[]): never => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields }); };
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return fail([{ field: 'body', problem: 'send an object with tasks and types' }]);
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).filter((k) => !['tasks', 'types', 'min_confidence'].includes(k));
  if (extra.length) return fail([{ field: extra[0], problem: 'this field is not part of the contract' }]);
  const tasks = o.tasks;
  if (!Array.isArray(tasks) || tasks.length === 0 || tasks.some((t) => typeof t !== 'string')) return fail([{ field: 'tasks', problem: `give a list of tasks; available now: ${TASKS.join(', ')}` }]);
  const bad = (tasks as string[]).findIndex((t) => !(TASKS as readonly string[]).includes(t));
  if (bad >= 0) return fail([{ field: `tasks[${bad}]`, problem: `this task is not available yet; available now: ${TASKS.join(', ')}` }]);
  const types = typesFromBody(o.types);
  if (isProblems(types)) return fail(types);
  const m = o.min_confidence;
  if (m !== undefined && (typeof m !== 'number' || !Number.isInteger(m) || m < 0 || m > 100)) return fail([{ field: 'min_confidence', problem: 'give a whole number from 0 to 100 (percent)' }]);
  return { tasks: [...new Set(tasks as string[])], types, minConfidence: m === undefined ? Math.round(DEFAULT_MIN_CONFIDENCE * 100) : (m as number) };
}
