/**
 * @file    processing-analytics.dto.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * The shape of the processing analytics answer.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/apps/platform-api/src/dtos/audit-analytics/processing-analytics.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AUD01-005
 * @ac       AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
 * @contract API-AUD-03
 * @subtask  ST-AUD01-005-BE-04
 */


import type { ProcessingView } from '@pdf/audit-analytics';

type FiguresShape = ProcessingView['figures'];
const figures = (f: FiguresShape): Record<string, unknown> => ({ jobs: f.jobs, succeeded: f.succeeded, failed: f.failed, cancelled: f.cancelled, in_progress: f.inProgress, success_rate: f.successRate, failure_rate: f.failureRate });

/**
 * ProcessingAnalyticsDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-AUD-03
 * @story    US-AUD01-005
 */
export class ProcessingAnalyticsDto {
  static toView(v: ProcessingView): Record<string, unknown> {
    return {
      period: v.period, tenant_id: v.tenantId ?? null, ...figures(v.figures), avg_processing_seconds: v.avgProcessingSeconds, ocr_share: v.ocrShare,
      usage: { documents: v.usage.documents, pages: v.usage.pages, ocr_pages: v.usage.ocrPages, ai_tokens: v.usage.aiTokens },
      ...(v.steps ? { steps: v.steps.map((s) => ({ step: s.step, runs: s.runs, failed: s.failed, failure_rate: s.failureRate, avg_seconds: s.avgSeconds })) } : {}),
      ...(v.days ? { days: v.days.map((d) => ({ day: d.day, ...figures(d.figures) })) } : {}),
    };
  }
}
