/**
 * @file    status-rules.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the status rules. In plain words: the status follows the job, progress is counted in steps, a failure gets a readable reason and a finished document stays finished.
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


import { isFinal, reasonOf, statusOfJob } from './status-rules';

const steps = (...states: [string, string, string?][]) => states.map(([step, state, errorCode]) => ({ step, state, errorCode }));

describe('statusOfJob', () => {
  it('is Queued when nothing has started', () => {
    expect(statusOfJob({ state: 'queued', steps: steps(['validate', 'queued'], ['extract', 'queued']) })).toEqual({ status: 'Queued', progressPercent: 0, stepsDone: 0, stepsTotal: 2 });
  });
  it('is Processing while steps run and counts finished and skipped steps', () => {
    const v = statusOfJob({ state: 'running', steps: steps(['validate', 'succeeded'], ['ocr', 'skipped'], ['extract', 'running'], ['structure', 'queued']) });
    expect(v).toMatchObject({ status: 'Processing', progressPercent: 50, stepsDone: 2, stepsTotal: 4 });
  });
  it('is Needs Review when only the review is left and every step before it is done', () => {
    const v = statusOfJob({ state: 'running', steps: steps(['validate', 'succeeded'], ['extract', 'succeeded'], ['structure', 'succeeded'], ['review', 'queued'], ['publish', 'queued']) });
    expect(v).toMatchObject({ status: 'Needs Review', progressPercent: 60 });
  });
  it('is Completed at 100 percent when the job succeeded', () => {
    expect(statusOfJob({ state: 'succeeded', steps: steps(['validate', 'succeeded'], ['extract', 'succeeded']) })).toMatchObject({ status: 'Completed', progressPercent: 100 });
  });
  it('is Failed with a reason a person can read, never the raw code', () => {
    const v = statusOfJob({ state: 'failed', steps: steps(['validate', 'succeeded'], ['ocr', 'failed', 'FILE_PROTECTED']) });
    expect(v.status).toBe('Failed');
    expect(v.reason).toBe('Processing stopped while reading the text: the file is protected by a password.');
    expect(v.reason).not.toContain('FILE_PROTECTED');
  });
  it('says so when a job was cancelled, and copes with an unknown code or no steps', () => {
    expect(statusOfJob({ state: 'cancelled', steps: [] })).toMatchObject({ status: 'Failed', reason: 'Processing was cancelled.', progressPercent: 0 });
    expect(reasonOf({ state: 'failed', steps: steps(['mystery', 'failed', 'ODD']) })).toBe('Processing stopped while a processing step.');
  });
});

describe('isFinal', () => {
  it('is true only for Completed and Failed', () => {
    expect(['Uploaded', 'Queued', 'Processing', 'Needs Review'].some((s) => isFinal(s as never))).toBe(false);
    expect(isFinal('Completed') && isFinal('Failed')).toBe(true);
  });
});
