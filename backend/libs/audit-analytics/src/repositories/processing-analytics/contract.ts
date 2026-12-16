/**
 * @file    contract.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * What the processing analytics store must answer. In plain words: counts of jobs by state, the average time of finished jobs, and the figures for each step and each day.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/libs/audit-analytics/src/repositories/processing-analytics/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AUD01-005
 * @ac       AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
 * @contract API-AUD-03
 * @subtask  ST-AUD01-005-BE-03
 */


import type { JobCounts } from '../../processing-analytics-rules';

export interface StepFigures { step: string; runs: number; failed: number; avgSeconds: number | null }
export interface DayFigures { day: string; counts: JobCounts }
export interface Window { tenantId?: string; from: Date; to: Date }

export interface ProcessingAnalyticsRepository {
  /** Jobs created in the window, by state. */
  jobCounts(w: Window): Promise<JobCounts>;
  /** Average seconds from start to finish of the jobs that succeeded in the window. */
  avgJobSeconds(w: Window): Promise<number | null>;
  /** For each step (in pipeline order): runs, failures and average seconds of the ones that succeeded. */
  stepFigures(w: Window): Promise<StepFigures[]>;
  /** For each day with jobs (UTC), oldest first. */
  dayFigures(w: Window): Promise<DayFigures[]>;
  tenantExists(tenantId: string): Promise<boolean>;
}
