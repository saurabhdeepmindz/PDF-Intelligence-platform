/**
 * @file    status-rules.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Rules of the processing status. In plain words: the status of a document is read from the state of its job, with the progress as a percentage and a reason a person can understand when it failed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-009
 * @ac       AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-11
 * @subtask  ST-ING01-009-BE-02
 */


import type { FieldRule } from '@pdf/security';
import type { DocumentStatus } from './document-rules';

export interface JobProgressStep { step: string; state: string; errorCode?: string }
export interface JobProgress { state: string; steps: JobProgressStep[] }
export interface StatusView { status: DocumentStatus; reason?: string; progressPercent: number; stepsDone: number; stepsTotal: number }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const STATUS_RULES: Readonly<Record<string, Readonly<Record<string, FieldRule>>>> = {
  path: { document_id: { type: 'string', min: 36, max: 36, pattern: UUID } },
};
const DONE = new Set(['succeeded', 'skipped']);
const STEP_WORDS: Readonly<Record<string, string>> = { validate: 'checking the file', ocr: 'reading the text', extract: 'extracting the fields', structure: 'structuring the result', review: 'the review', publish: 'publishing the result' };
const CODE_WORDS: Readonly<Record<string, string>> = {
  FILE_UNREADABLE: 'the file could not be read', FILE_PROTECTED: 'the file is protected by a password', FILE_TOO_LARGE: 'the file is larger than allowed',
  TIME_LIMIT: 'it took longer than the time allowed', PROVIDER_UNAVAILABLE: 'the AI service could not be reached', GUARDRAIL_BLOCKED: 'a safety rule stopped it',
};

/** What went wrong in words a person can read; never the raw error code. */
export function reasonOf(job: JobProgress): string {
  if (job.state === 'cancelled') return 'Processing was cancelled.';
  const bad = job.steps.find((s) => s.state === 'failed');
  const where = bad ? STEP_WORDS[bad.step] ?? 'a processing step' : 'a processing step';
  const why = bad?.errorCode ? CODE_WORDS[bad.errorCode] : undefined;
  return `Processing stopped while ${where}${why ? `: ${why}` : ''}.`;
}

/** The status of a document from its job: waiting, working, waiting for a person to review, done or failed. */
export function statusOfJob(job: JobProgress): StatusView {
  const total = job.steps.length;
  const done = job.steps.filter((s) => DONE.has(s.state)).length;
  const percent = total === 0 ? 0 : Math.floor((done / total) * 100);
  const base = { progressPercent: percent, stepsDone: done, stepsTotal: total };
  if (job.state === 'succeeded') return { status: 'Completed', ...base, progressPercent: 100 };
  if (job.state === 'failed' || job.state === 'cancelled') return { status: 'Failed', reason: reasonOf(job), ...base };
  const next = job.steps.find((s) => !DONE.has(s.state));
  if (next?.step === 'review' && done === job.steps.findIndex((s) => s.step === 'review')) return { status: 'Needs Review', ...base };
  return { status: job.state === 'running' || done > 0 ? 'Processing' : 'Queued', ...base };
}

/** A finished document is never moved back by a later read. */
export const isFinal = (s: DocumentStatus): boolean => s === 'Completed' || s === 'Failed';
