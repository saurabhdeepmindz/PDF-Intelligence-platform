/**
 * @file    document-insights.service.ts
 * @module  EPIC-INS-01 AI document understanding and insights
 *
 * @description
 * The insights of a document. In plain words: one route reads the tasks asked for (classification, summary), one queues a request to be kept; the right, the tenant, the limits and the audit are checked here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/libs/documents/src/services/document-insights.service.ts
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
import { entityOptions } from '../insights/entity-options';
import { insightBody, tasksFromQuery } from '../insights/insight-request';
import type { Task } from '../insights/insight-request';
import { keyPointOptions } from '../insights/key-points-options';
import { rewriteOptions } from '../insights/rewrite-options';
import { summaryOptions } from '../insights/summary-options';
import { translationOptions } from '../insights/translation-options';
import type { DocumentOperationsRepository } from '../repositories/document-operations';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import type { TenantStatusPort } from '../document-ports';
import { refusing } from './content-refusal';
import type { ClassificationAnswer, DocumentClassificationService } from './document-classification.service';
import type { DocumentSummarisationService, Summary } from './document-summarisation.service';
import type { EntityExtractionService, EntityResult } from './entity-extraction.service';
import type { LayoutAnalysisService } from './layout-analysis.service';
import { OperationSupport } from './operation-support';
import type { KeyPoints, KeyPointsService } from './key-points.service';
import type { Rewrite, RewriteService } from './rewrite.service';
import type { Translation, TranslationService } from './translation.service';
import type { OperationAccepted } from './operation-support';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NAME = (max: number): FieldRule => ({ type: 'string', min: 1, max, optional: true });
export const INSIGHT_QUERY: Readonly<Record<string, FieldRule>> = {
  tasks: NAME(40), types: NAME(1500), min_confidence: { type: 'string', min: 1, max: 3, pattern: /^(100|[1-9]?\d)$/, optional: true },
  scope: NAME(10), pages: NAME(12), section_id: NAME(40), length: NAME(10), audience: NAME(10), target_language: NAME(10), level: NAME(15), items: NAME(120), kinds: NAME(120), flag_below: { type: 'string', min: 1, max: 3, pattern: /^(100|[1-9]?\d)$/, optional: true },
};
export interface InsightsAnswer { documentId: string; version: number; tasks: Task[]; classification: ClassificationAnswer | null; summary: Summary | null; entities: EntityResult | null; translation: Translation | null; keyPoints: KeyPoints | null; rewrite: Rewrite | null }
export interface InsightRequestAccepted extends OperationAccepted { tasks: string[] }

/**
 * DocumentInsightsService
 * Holds the business rules of the routes of the insights.
 * In plain words: answers the tasks asked for and queues a request without keeping any text.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-001, US-INS01-002; contracts API-CNT-09, API-CNT-10
 * @story    US-INS01-001
 * @contract API-CNT-09, API-CNT-10
 * @ac       AC-INS-01, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04
 * @owasp   A01 AC-SEC-INS-01
 * @owasp   A03 AC-SEC-INS-02
 * @owasp   A09 AC-SEC-INS-04
 */
export class DocumentInsightsService {
  private readonly gate: OperationSupport;

  constructor(
    private readonly layout: Pick<LayoutAnalysisService, 'getContentLayout'>,
    private readonly classifier: Pick<DocumentClassificationService, 'classify'>,
    private readonly summaries: Pick<DocumentSummarisationService, 'summarise'>,
    private readonly entities: Pick<EntityExtractionService, 'extract'>,
    operations: DocumentOperationsRepository,
    private readonly documents: Pick<SingleFileUploadRepository, 'find'>,
    tenants: TenantStatusPort,
    private readonly audit: AuditPort,
    idempotency: IdempotencyPort,
    private readonly more: { translation?: Pick<TranslationService, 'translate'>; keyPoints?: Pick<KeyPointsService, 'read'>; rewrite?: Pick<RewriteService, 'rewrite'> } = {},
  ) {
    this.gate = new OperationSupport(operations, tenants, audit, idempotency);
  }

  /** @contract API-CNT-09 @ac AC-INS-01, AC-INS-02, AC-INS-03, AC-INS-04 */
  async getContentInsights(caller: Caller, params: unknown, query: unknown): Promise<InsightsAnswer> {
    const q = (query ?? {}) as Record<string, string>;
    const l = await this.layout.getContentLayout(caller, params, q, INSIGHT_QUERY);   // access, tenant, validation and a readable file are checked here
    return refusing(this.audit, caller, async () => {
      const tasks = tasksFromQuery(q.tasks);
      const options = tasks.includes('summary') ? summaryOptions(q) : null;
      if (Array.isArray(options)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: options });
      const wanted = tasks.includes('entities') ? entityOptions(q.kinds, q.flag_below === undefined ? undefined : Number(q.flag_below) / 100) : null;
      if (Array.isArray(wanted)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: wanted });
      const moved = tasks.includes('translation') ? translationOptions(q) : null;
      if (Array.isArray(moved)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: moved });
      const kp = tasks.includes('key_points') ? keyPointOptions(q, q.flag_below === undefined ? undefined : Number(q.flag_below) / 100) : null;
      if (Array.isArray(kp)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: kp });
      const rw = tasks.includes('rewrite') ? rewriteOptions(q) : null;
      if (Array.isArray(rw)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: rw });
      const classification = tasks.includes('classification') ? await this.classifier.classify(caller, l.documentId, l.pages, q) : null;
      const summary = options ? await this.summaries.summarise(caller, params, options) : null;
      const entities = wanted ? await this.entities.extract(caller, params, wanted) : null;
      const translation = moved && this.more.translation ? await this.more.translation.translate(caller, params, moved) : null;
      return { documentId: l.documentId, version: l.version, tasks, classification, summary, entities, translation, keyPoints: kp && this.more.keyPoints ? await this.more.keyPoints.read(caller, params, kp) : null, rewrite: rw && this.more.rewrite ? await this.more.rewrite.rewrite(caller, params, rw) : null };
    });
  }

  /** @contract API-CNT-10 @ac AC-INS-01, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-04 */
  async createInsightRequest(caller: Caller, documentId: string, input: unknown, key?: string): Promise<InsightRequestAccepted> {
    await this.gate.allowed(caller, 'insight');
    return this.gate.once(caller, 'insight', key, async () => {
      const doc = UUID.test(documentId) ? await this.documents.find(caller.tenantId, documentId) : undefined;
      if (!doc) throw await this.gate.refused(caller, 'insight', 'NOT_FOUND');
      const body = await this.gate.checked(caller, 'insight', () => insightBody(input));
      const done = await this.gate.queue(caller, 'insight', [doc.id], { tasks: body.tasks, types: body.types, min_confidence: body.minConfidence, summary: body.summary, entities: body.entities, translation: body.translation, key_points: body.keyPoints, rewrite: body.rewrite }, { tasks: body.tasks, types: body.types.length, ...(body.summary ? { scope: body.summary.scope, length: body.summary.length, save: body.summary.save } : {}), ...(body.entities ? { kinds: body.entities.kinds } : {}), ...(body.translation ? { target: body.translation.targetLanguage, for_review: body.translation.forReview } : {}), ...(body.keyPoints ? { items: body.keyPoints.items } : {}), ...(body.rewrite ? { level: body.rewrite.level } : {}) });
      return { ...done, tasks: body.tasks };
    });
  }
}
