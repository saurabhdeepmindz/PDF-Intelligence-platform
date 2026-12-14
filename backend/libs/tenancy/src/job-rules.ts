/**
 * @file    job-rules.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Rules of jobs. In plain words: the states of a job and its steps, how far a job has got, where a job restarts after a stop, how long a step may run, and how a list of jobs is asked for.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-007
 * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01, AC-SEC-PADM-14-02, AC-SEC-PADM-14-03, AC-SEC-TADM-14-01, AC-SEC-TADM-14-02, AC-SEC-TADM-14-03
 * @contract API-JOB-01, API-JOB-02, API-JOB-03
 * @subtask  ST-PIP01-007-BE-04
 */


import type { FieldRule } from '@pdf/security';
import type { StepCode } from './pipeline-rules';

export const JOB_STATES = ['queued', 'running', 'succeeded', 'failed', 'cancelled'] as const;
export const STEP_STATES = ['queued', 'running', 'succeeded', 'failed', 'skipped', 'cancelled'] as const;
export type JobState = (typeof JOB_STATES)[number];
export type StepState = (typeof STEP_STATES)[number];
export const DEFAULT_LIMIT = 25;

/** {blue}Suggested time limits in seconds for one run of a step; 0 means no limit (a person does the review). The tenant may set its own.{/blue} */
export const DEFAULT_STEP_LIMITS: Readonly<Record<StepCode, number>> = { validate: 60, ocr: 900, extract: 600, structure: 300, review: 0, publish: 120 };

export interface StepProgress { step: string; state: string }
const DONE = new Set<string>(['succeeded', 'skipped']);

/** FR-137.2: how far the job has got, as a whole number from 0 to 100: the steps that are done out of all steps. */
export function progressOf(steps: readonly StepProgress[]): number {
  return steps.length === 0 ? 0 : Math.floor((steps.filter((s) => DONE.has(s.state)).length / steps.length) * 100);
}

/** FR-137.5: the step a job continues from after a restart: the first step that is not finished. `undefined` when all are done. */
export function resumePoint<T extends StepProgress>(steps: readonly T[]): T | undefined {
  return steps.find((s) => !DONE.has(s.state));
}

/** FR-137.4: the time limit of a step for a tenant: the tenant's own value when it has one, otherwise the default. */
export function limitFor(step: string, own?: Partial<Record<string, number>>): number {
  const v = own?.[step];
  return typeof v === 'number' && Number.isInteger(v) && v >= 5 && v <= 7200 ? v : (DEFAULT_STEP_LIMITS as Record<string, number>)[step] ?? 300;
}

/** FR-137.3: has a step run beyond its limit? A limit of 0 never runs out. */
export function timedOut(startedAt: Date, limitSeconds: number, now: Date): boolean {
  return limitSeconds > 0 && now.getTime() - startedAt.getTime() > limitSeconds * 1000;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const COMMON: Record<string, FieldRule> = {
  limit: { type: 'int', min: 1, max: 100, optional: true }, cursor: { type: 'string', min: 1, max: 200, optional: true },
  state: { type: 'enum', values: [...JOB_STATES], optional: true },
  pipeline_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
  document_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true },
};
export const JOB_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  /** A tenant caller. */
  list: COMMON,
  /** A platform administrator may also look at one tenant. */
  listAll: { ...COMMON, tenant_id: { type: 'string', min: 36, max: 36, pattern: UUID, optional: true } },
  id: { job_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
};

/** {blue}Suggested number of automatic retries per step after the first try. The tenant may set its own (0 to 10).{/blue} */
export const DEFAULT_RETRIES: Readonly<Record<StepCode, number>> = { validate: 2, ocr: 3, extract: 3, structure: 2, review: 0, publish: 3 };
export const MAX_RETRIES = 10;
export const BACKOFF_FIRST_SECONDS = 30;
export const BACKOFF_MAX_SECONDS = 900;

/** FR-138.4: the retries a step may use for a tenant: its own whole number from 0 to 10, otherwise the default. */
export function retriesFor(step: string, own?: Partial<Record<string, number>>): number {
  const v = own?.[step];
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= MAX_RETRIES ? v : (DEFAULT_RETRIES as Record<string, number>)[step] ?? 2;
}

/** FR-138.1: the wait before try number `attempt + 1`, longer after each failed try: 30 s, 60 s, 120 s ... up to 15 minutes. */
export function backoffSeconds(failedAttempts: number): number {
  return Math.min(BACKOFF_FIRST_SECONDS * 2 ** Math.max(0, failedAttempts - 1), BACKOFF_MAX_SECONDS);
}

export type AfterFailure = { action: 'retry'; waitSeconds: number } | { action: 'fail' };
/** FR-138.1 and FR-138.2: after a failed try, retry (waiting longer each time) while retries are left, otherwise the job is finally failed. */
export function afterFailure(failedAttempts: number, retries: number): AfterFailure {
  return failedAttempts <= retries ? { action: 'retry', waitSeconds: backoffSeconds(failedAttempts) } : { action: 'fail' };
}

/** FR-138.2: the reason shown for a failed step; a code the platform does not know is shown as a general failure. Never the text of the document. */
const REASONS: Readonly<Record<string, string>> = {
  STEP_TIMEOUT: 'The step ran longer than its time limit.',
  STEP_ERROR: 'The step stopped with an error.',
  DOCUMENT_UNREADABLE: 'The document could not be read.',
  DOCUMENT_REJECTED: 'The document was refused by the checks.',
  PROVIDER_UNAVAILABLE: 'The model service could not be reached.',
  OUTPUT_INVALID: 'The result did not match the expected shape.',
};
export const ERROR_CODES: readonly string[] = Object.keys(REASONS);
export const reasonFor = (code: string | undefined): string | undefined => (code === undefined ? undefined : REASONS[code] ?? 'The step failed.');

export const RERUN_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = { id: JOB_RULES.id };
