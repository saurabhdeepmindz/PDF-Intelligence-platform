/**
 * @file    in-memory-processing.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * A stand-in of the processing analytics store for tests.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AUD01-005
 * @ac       AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
 * @contract API-AUD-03
 * @subtask  ST-AUD01-005-BE-03
 */


import type { JobCounts } from '../processing-analytics-rules';
import type { DayFigures, ProcessingAnalyticsRepository, StepFigures, Window } from '../repositories/processing-analytics';

export class InMemoryProcessing implements ProcessingAnalyticsRepository {
  tenants = new Set<string>();
  counts: JobCounts = { queued: 0, running: 0, succeeded: 0, failed: 0, cancelled: 0 };
  avg: number | null = null;
  steps: StepFigures[] = [];
  days: DayFigures[] = [];
  readonly asked: Window[] = [];
  async jobCounts(w: Window): Promise<JobCounts> { this.asked.push(w); return this.counts; }
  async avgJobSeconds(): Promise<number | null> { return this.avg; }
  async stepFigures(): Promise<StepFigures[]> { return this.steps; }
  async dayFigures(): Promise<DayFigures[]> { return this.days; }
  async tenantExists(t: string): Promise<boolean> { return this.tenants.has(t); }
}
