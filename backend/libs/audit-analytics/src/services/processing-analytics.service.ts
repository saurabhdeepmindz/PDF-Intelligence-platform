/**
 * @file    processing-analytics.service.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Rules of the processing analytics. In plain words: how many documents were processed, how many succeeded or failed, how long it took, how much needed text recognition and how many AI tokens were used, for one month, for the platform or one tenant; the usage counts are the very counts of usage metering.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/libs/audit-analytics/src/services/processing-analytics.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AUD01-005
 * @ac       AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
 * @contract API-AUD-03
 * @subtask  ST-AUD01-005-BE-02
 */


import type { FieldProblem } from '@pdf/security';
import { PROCESSING_RULES, figuresOf, monthOf, ocrShare, seconds } from '../processing-analytics-rules';
import type { Figures, ProcessingGroup } from '../processing-analytics-rules';
import type { DayFigures, ProcessingAnalyticsRepository, StepFigures } from '../repositories/processing-analytics';
import type { TrailAudit, TrailCaller, TrailValidator } from './audit-trail.service';

/** The usage counts of metering, read through the one door that metering offers. */
export interface UsageCounts { totals(o: { tenantId?: string; from: Date; to: Date }): Promise<Partial<Record<'documents' | 'pages' | 'ocr_pages' | 'ai_tokens' | 'storage_mb' | 'api_calls', number>>> }

export interface ProcessingView {
  period: string; tenantId?: string; figures: Figures; avgProcessingSeconds: number | null; ocrShare: number | null;
  usage: { documents: number; pages: number; ocrPages: number; aiTokens: number };
  steps?: (StepFigures & { failureRate: number | null })[]; days?: { day: string; figures: Figures }[];
}

/**
 * ProcessingAnalyticsService
 * Holds the business rules of the story.
 * In plain words: `getProcessingAnalytics` answers the platform administrator for all tenants or one tenant, for one month.
 *
 * @rtm      epic EPIC-AUD-01; stories US-AUD01-005; workflows W31; frd FR-186; contracts API-AUD-03
 * @story    US-AUD01-005
 * @contract API-AUD-03
 * @ac       AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
 * @owasp   A01 AC-SEC-PADM-19-01
 * @owasp   A03 AC-SEC-PADM-19-03
 * @owasp   A09 AC-SEC-PADM-19-04
 */
export class ProcessingAnalyticsService {
  constructor(
    private readonly repo: ProcessingAnalyticsRepository,
    private readonly usage: UsageCounts,
    private readonly validator: TrailValidator,
    private readonly audit: TrailAudit,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /**
   * Get processing analytics.
   * In plain words: volumes, success and failure rates, average time, share of text recognition and AI use for a month; by step or by day when asked.
   *
   * @contract API-AUD-03
   * @ac       AC-AUD-01, AC-AUD-02
   */
  async getProcessingAnalytics(caller: TrailCaller, query: unknown): Promise<ProcessingView> {
    if (caller.role !== 'A3') await this.refuse(caller, 'FORBIDDEN');
    let q: { period?: string; tenant_id?: string; group_by?: ProcessingGroup };
    try { q = this.validator.validate(PROCESSING_RULES, query) as typeof q; } catch (e) { return this.failed(caller, e); }
    if (q.tenant_id !== undefined && !(await this.repo.tenantExists(q.tenant_id))) await this.refuse(caller, 'NOT_FOUND');
    const m = monthOf(q.period, this.clock());
    const w = { tenantId: q.tenant_id, from: m.from, to: m.to };
    const counts = await this.repo.jobCounts(w);
    const use = await this.usage.totals(w);
    const view: ProcessingView = {
      period: m.label, tenantId: q.tenant_id, figures: figuresOf(counts), avgProcessingSeconds: seconds(await this.repo.avgJobSeconds(w)),
      ocrShare: ocrShare(use.ocr_pages ?? 0, use.pages ?? 0), usage: { documents: use.documents ?? 0, pages: use.pages ?? 0, ocrPages: use.ocr_pages ?? 0, aiTokens: use.ai_tokens ?? 0 },
    };
    if (q.group_by === 'step') view.steps = (await this.repo.stepFigures(w)).map((s) => ({ ...s, avgSeconds: seconds(s.avgSeconds), failureRate: s.runs > 0 ? Math.round((s.failed / s.runs) * 1000) / 10 : null }));
    if (q.group_by === 'day') view.days = (await this.repo.dayFigures(w)).map((d: DayFigures) => ({ day: d.day, figures: figuresOf(d.counts) }));
    await this.audit.write({ actorId: caller.userId, action: 'analytics.processing_read', tenantId: caller.tenantId, result: 'success', detail: { period: m.label, tenant_id: q.tenant_id ?? null, group_by: q.group_by ?? 'none' } });
    return view;
  }

  private async failed(caller: TrailCaller, e: unknown): Promise<never> {
    const fields = (e as { fields?: FieldProblem[] }).fields;
    await this.audit.write({ actorId: caller.userId, action: 'analytics.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
    throw e;
  }

  private async refuse(caller: TrailCaller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'analytics.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw new Error(code);
  }
}
