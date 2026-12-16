/**
 * @file    processing-analytics-rules.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Rules of the processing analytics. In plain words: which filters a request takes, how the month is read, and how the figures are worked out (rates, average time, share of text recognition).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AUD01-005
 * @ac       AC-AUD-01, AC-AUD-02, AC-SEC-PADM-19-01, AC-SEC-PADM-19-02, AC-SEC-PADM-19-03, AC-SEC-PADM-19-04
 * @contract API-AUD-03
 * @subtask  ST-AUD01-005-BE-04
 */


import type { FieldRule } from '@pdf/security';

export const PROCESSING_GROUPS = ['none', 'day', 'step'] as const;
export type ProcessingGroup = (typeof PROCESSING_GROUPS)[number];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PERIOD = /^(20\d\d|2[1-9]\d\d)-(0[1-9]|1[0-2])$/;

export const PROCESSING_RULES: Readonly<Record<string, FieldRule>> = {
  period: { type: 'string', min: 7, max: 7, pattern: PERIOD, optional: true },
  tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
  group_by: { type: 'enum', values: [...PROCESSING_GROUPS], optional: true },
};

/** The month of a "YYYY-MM" label, or of `now`, from its first day to the first day of the next month (UTC). */
export function monthOf(label: string | undefined, now: Date): { label: string; from: Date; to: Date } {
  const [y, m] = label ? label.split('-').map(Number) : [now.getUTCFullYear(), now.getUTCMonth() + 1];
  return { label: `${y}-${String(m).padStart(2, '0')}`, from: new Date(Date.UTC(y, m - 1, 1)), to: new Date(Date.UTC(y, m, 1)) };
}

export interface JobCounts { queued: number; running: number; succeeded: number; failed: number; cancelled: number }
export interface Figures { jobs: number; succeeded: number; failed: number; cancelled: number; inProgress: number; successRate: number | null; failureRate: number | null }

const rate = (n: number, of: number): number | null => (of > 0 ? Math.round((n / of) * 1000) / 10 : null);

/** FR-186.6: the rates are worked out over the work that has ended (succeeded or failed); cancelled and waiting work is shown but is not counted in a rate. */
export function figuresOf(c: JobCounts): Figures {
  const ended = c.succeeded + c.failed;
  return { jobs: c.queued + c.running + c.succeeded + c.failed + c.cancelled, succeeded: c.succeeded, failed: c.failed, cancelled: c.cancelled, inProgress: c.queued + c.running, successRate: rate(c.succeeded, ended), failureRate: rate(c.failed, ended) };
}

/** FR-186.7: the share of pages that needed text recognition, in percent; none when no page was counted. */
export const ocrShare = (ocrPages: number, pages: number): number | null => (pages > 0 ? Math.round((Math.min(ocrPages, pages) / pages) * 1000) / 10 : null);

/** Seconds, one decimal; none when no work ended. */
export const seconds = (v: number | null | undefined): number | null => (v === null || v === undefined || Number.isNaN(v) ? null : Math.round(v * 10) / 10);
