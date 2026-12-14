/**
 * @file    log-rules.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Rules of processing logs. In plain words: which things are written to a job\u0027s log, how long a tenant keeps them, and how a list of log lines is asked for.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-012
 * @ac       AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-04
 * @subtask  ST-PIP01-012-BE-04
 */


import type { FieldRule } from '@pdf/security';

export const LOG_EVENTS = ['job.queued', 'step.started', 'step.finished', 'step.retry_scheduled', 'step.failed', 'job.failed', 'job.cancelled', 'job.rerun', 'job.routed'] as const;
export const LOG_RESULTS = ['ok', 'retry', 'failed', 'info'] as const;
export type LogEvent = (typeof LOG_EVENTS)[number];
export type LogResult = (typeof LOG_RESULTS)[number];
export const DEFAULT_LOG_LIMIT = 50;
/** {blue}Suggested keeping time of processing logs in days; a tenant may set its own from 7 to 3650 days.{/blue} */
export const DEFAULT_RETENTION_DAYS = 90;

/** FR-142.4: the keeping time of a tenant: its own whole number of days from 7 to 3650, otherwise the default. */
export const retentionFor = (own?: number): number => (typeof own === 'number' && Number.isInteger(own) && own >= 7 && own <= 3650 ? own : DEFAULT_RETENTION_DAYS);
/** The moment before which a line is past its keeping time. */
export const keepUntil = (now: Date, days: number): Date => new Date(now.getTime() - days * 86_400_000);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const LOG_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  list: { limit: { type: 'int', min: 1, max: 200, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true }, step: { type: 'string', min: 1, max: 40, pattern: /^[a-z][a-z0-9_.-]*$/, optional: true }, result: { type: 'enum', values: [...LOG_RESULTS], optional: true } },
  id: { job_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
};
