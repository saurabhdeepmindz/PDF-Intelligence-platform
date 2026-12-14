/**
 * @file    health-rules.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * Rules of the health view. In plain words: when a count of work is a warning, when a part of the platform is down, how the answer is rolled up into one status, and how long the history is kept.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ADM01-009
 * @ac       AC-ADM-12, AC-SEC-PADM-17-01, AC-SEC-PADM-17-02, AC-SEC-PADM-17-03, AC-SEC-PADM-17-04, AC-SEC-PADM-17-05
 * @contract API-AUD-06
 * @subtask  ST-ADM01-009-BE-04
 */


export const HEALTH_STATUSES = ['ok', 'degraded', 'down'] as const;
export type HealthStatus = (typeof HEALTH_STATUSES)[number];
export const COMPONENT_STATES = ['up', 'down', 'unknown'] as const;
export type ComponentState = (typeof COMPONENT_STATES)[number];
export interface WorkCounts { queued: number; running: number; completed1h: number; failed1h: number; oldestWaitSeconds: number }
export interface HealthAlert { code: string; severity: 'warning' | 'critical'; message: string }
export interface Component { name: string; state: ComponentState }

/** {blue}Suggested alert lines: more than 500 jobs waiting, the oldest waiting more than 15 minutes, more than 20 in 100 jobs of the last hour failing (from 10 jobs on).{/blue} */
export const HEALTH_LINES = { queueDepth: 500, oldestWaitSeconds: 900, failureRate: 0.2, minJobsForRate: 10 } as const;
/** {blue}Suggested keeping time of the health history: 7 days; the answer shows the last 24 points.{/blue} */
export const HISTORY_KEEP_HOURS = 168;
export const HISTORY_SHOWN = 24;
/** The parts of the platform the platform administrator sees. */
export const COMPONENT_NAMES = ['api', 'database', 'queue', 'workers'] as const;

export const failureRateOf = (c: WorkCounts): number => {
  const done = c.completed1h + c.failed1h;
  return done === 0 ? 0 : c.failed1h / done;
};
/** Jobs finished per minute over the last hour. */
export const perMinute = (c: WorkCounts): number => Math.round(((c.completed1h + c.failed1h) / 60) * 100) / 100;

/** FR-180.3: the alerts raised by the counts and by parts that are down. A part that is not built yet ("unknown") raises nothing. */
export function alertsFor(c: WorkCounts, components: readonly Component[] = []): HealthAlert[] {
  const out: HealthAlert[] = [];
  for (const p of components) if (p.state === 'down') out.push({ code: `COMPONENT_DOWN_${p.name.toUpperCase()}`, severity: 'critical', message: `The ${p.name} is not answering.` });
  if (c.queued > HEALTH_LINES.queueDepth) out.push({ code: 'QUEUE_DEEP', severity: 'warning', message: 'Many jobs are waiting.' });
  if (c.queued > 0 && c.oldestWaitSeconds > HEALTH_LINES.oldestWaitSeconds) out.push({ code: 'WAIT_LONG', severity: 'warning', message: 'The oldest job has waited longer than expected.' });
  if (c.completed1h + c.failed1h >= HEALTH_LINES.minJobsForRate && failureRateOf(c) > HEALTH_LINES.failureRate) out.push({ code: 'FAILURES_HIGH', severity: 'warning', message: 'Many jobs failed in the last hour.' });
  return out;
}
/** One status for the whole answer: any critical alert means down, any warning means degraded. */
export const statusOf = (alerts: readonly HealthAlert[]): HealthStatus => (alerts.some((a) => a.severity === 'critical') ? 'down' : alerts.length > 0 ? 'degraded' : 'ok');
export const keepFrom = (now: Date): Date => new Date(now.getTime() - HISTORY_KEEP_HOURS * 3_600_000);
