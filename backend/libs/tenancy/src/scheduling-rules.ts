/**
 * @file    scheduling-rules.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Rules of priority and scheduling. In plain words: three priority lanes, which job a worker takes next without starving the low lane, and when an off-peak or timed run may start.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-009
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-05
 * @subtask  ST-PIP01-009-BE-04
 */


import type { FieldProblem } from '@pdf/security';

export const LANES = ['high', 'normal', 'low'] as const;
export type Lane = (typeof LANES)[number];
const BASE: Readonly<Record<Lane, number>> = { high: 3, normal: 2, low: 1 };
/** FR-139.3: a waiting job gains one rank every this many minutes, so a job in a low lane is never starved by newer high-priority work. */
export const AGING_MINUTES = 10;
export const MAX_SCHEDULE_DAYS = 30;

/** {blue}Suggested lane of each plan. A plan this list does not know gets the normal lane. The tenant may be set to a lane of its own.{/blue} */
export const PLAN_LANES: Readonly<Record<string, Lane>> = { enterprise: 'high', standard: 'normal', trial: 'low' };
export const laneFor = (planCode?: string, own?: string): Lane => (LANES as readonly string[]).includes(own ?? '') ? (own as Lane) : PLAN_LANES[planCode ?? ''] ?? 'normal';

export interface Waiting { id: string; priority: string; createdAt: Date; runAfter?: Date; state: string }
/** FR-139.3: the rank of a waiting job now: its lane plus one for every AGING_MINUTES it has waited since it could start. */
export function rankOf(j: Waiting, now: Date): number {
  const since = Math.max(j.createdAt.getTime(), j.runAfter?.getTime() ?? 0);
  return (BASE[j.priority as Lane] ?? BASE.normal) + Math.floor(Math.max(0, now.getTime() - since) / (AGING_MINUTES * 60_000));
}
/** The order in which workers take queued jobs: only jobs that may start, highest rank first, the older first when ranks are equal. */
export function dispatchOrder<T extends Waiting>(jobs: readonly T[], now: Date): T[] {
  return jobs.filter((j) => j.state === 'queued' && (!j.runAfter || j.runAfter.getTime() <= now.getTime()))
    .sort((a, b) => rankOf(b, now) - rankOf(a, now) || a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id));
}

/** FR-139.4: the hours (UTC, 0 to 23) in which batch work is cheap; the window may wrap midnight. {blue}The platform default is a suggestion; a tenant may set its own.{/blue} */
export interface OffPeakWindow { startHour: number; endHour: number }
export const DEFAULT_OFF_PEAK: OffPeakWindow = { startHour: 20, endHour: 6 };
export const validWindow = (w: unknown): w is OffPeakWindow => !!w && typeof w === 'object' && [(w as OffPeakWindow).startHour, (w as OffPeakWindow).endHour].every((h) => Number.isInteger(h) && h >= 0 && h <= 23) && (w as OffPeakWindow).startHour !== (w as OffPeakWindow).endHour;
export function isOffPeak(at: Date, w: OffPeakWindow): boolean {
  const h = at.getUTCHours();
  return w.startHour < w.endHour ? h >= w.startHour && h < w.endHour : h >= w.startHour || h < w.endHour;
}
/** The start of the next off-peak period; now when it is off-peak already. */
export function nextOffPeak(now: Date, w: OffPeakWindow): Date {
  if (isOffPeak(now, w)) return now;
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), w.startHour));
  return d.getTime() > now.getTime() ? d : new Date(d.getTime() + 86_400_000);
}

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;
/** FR-139.2: when a run may start: `run_at` (a time up to 30 days ahead) or `off_peak` (the next off-peak period), not both. Returns the earliest start, or undefined for "now". */
export function startFor(input: { runAt?: string; offPeak?: boolean }, now: Date, window: OffPeakWindow): { at?: Date } | { problems: FieldProblem[] } {
  const problems: FieldProblem[] = [];
  if (input.runAt !== undefined && input.offPeak) return { problems: [{ field: 'off_peak', problem: 'cannot be used together with run_at' }] };
  if (input.runAt !== undefined) {
    const at = ISO.test(input.runAt) ? new Date(input.runAt) : undefined;
    if (!at || Number.isNaN(at.getTime())) problems.push({ field: 'run_at', problem: 'must be a date and time such as 2026-12-20T22:00:00Z' });
    else if (at.getTime() <= now.getTime()) problems.push({ field: 'run_at', problem: 'must be in the future' });
    else if (at.getTime() > now.getTime() + MAX_SCHEDULE_DAYS * 86_400_000) problems.push({ field: 'run_at', problem: `must be within ${MAX_SCHEDULE_DAYS} days` });
    else return { at };
  }
  if (problems.length) return { problems };
  if (input.offPeak) { const at = nextOffPeak(now, window); return at.getTime() > now.getTime() ? { at } : {}; }
  return {};
}
