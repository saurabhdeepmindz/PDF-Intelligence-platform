/**
 * @file    job-rules.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the job rules. In plain words: progress, the restart point, the time limits and the list questions behave as the requirements say.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-007
 * @ac       AC-PIP-07, AC-PIP-08, AC-PIP-09, AC-SEC-PADM-14-01, AC-SEC-PADM-14-02, AC-SEC-PADM-14-03, AC-SEC-TADM-14-01, AC-SEC-TADM-14-02, AC-SEC-TADM-14-03
 * @contract API-JOB-01, API-JOB-02
 * @tc       TC-PIP01-007-R01
 * @subtask  ST-PIP01-007-BE-04
 */


import { RequestValidator } from '@pdf/security';
import { DEFAULT_STEP_LIMITS, JOB_RULES, limitFor, progressOf, resumePoint, timedOut } from './job-rules';

const v = new RequestValidator();
const S = (...states: string[]) => states.map((state, i) => ({ step: ['validate', 'ocr', 'extract', 'structure'][i], state }));
const U = '00000000-0000-4000-8000-0000000000d1';

describe('progressOf (FR-137.2)', () => {
  it('counts done and skipped steps out of all steps, rounded down', () => {
    expect(progressOf([])).toBe(0);
    expect(progressOf(S('queued', 'queued'))).toBe(0);
    expect(progressOf(S('succeeded', 'queued', 'queued'))).toBe(33);
    expect(progressOf(S('succeeded', 'skipped', 'running', 'queued'))).toBe(50);
    expect(progressOf(S('succeeded', 'succeeded'))).toBe(100);
    expect(progressOf(S('succeeded', 'failed'))).toBe(50);
  });
});

describe('resumePoint (FR-137.5)', () => {
  it('is the first step that is not finished, and nothing when all are', () => {
    expect(resumePoint(S('succeeded', 'failed', 'queued'))?.step).toBe('ocr');
    expect(resumePoint(S('succeeded', 'skipped', 'cancelled'))?.step).toBe('extract');
    expect(resumePoint(S('succeeded', 'skipped'))).toBeUndefined();
  });
});

describe('time limits (FR-137.4)', () => {
  it('uses the default, or the tenant value when it is a whole number from 5 to 7200', () => {
    expect(limitFor('ocr')).toBe(DEFAULT_STEP_LIMITS.ocr);
    expect(limitFor('ocr', { ocr: 30 })).toBe(30);
    for (const bad of [4, 7201, 1.5, Number.NaN]) expect(limitFor('ocr', { ocr: bad })).toBe(DEFAULT_STEP_LIMITS.ocr);
    expect(limitFor('review')).toBe(0);
  });
  it('a step runs out only after its limit; a limit of 0 never runs out', () => {
    const t0 = new Date('2026-12-14T10:00:00Z');
    expect(timedOut(t0, 60, new Date('2026-12-14T10:01:00Z'))).toBe(false);
    expect(timedOut(t0, 60, new Date('2026-12-14T10:01:01Z'))).toBe(true);
    expect(timedOut(t0, 0, new Date('2027-12-14T10:01:01Z'))).toBe(false);
  });
});

describe('list questions', () => {
  it('accept the filters and refuse a bad state, a bad id, a bad limit and unknown fields', () => {
    expect(v.validate(JOB_RULES.list, { state: 'failed', pipeline_id: U, document_id: U, limit: 10 })).toMatchObject({ state: 'failed' });
    for (const bad of [{ state: 'paused' }, { pipeline_id: 'x' }, { limit: 0 }, { limit: 101 }, { extra: 1 }, { tenant_id: U }]) expect(() => v.validate(JOB_RULES.list, bad)).toThrow();
  });
  it('lets only the platform list narrow to a tenant', () => {
    expect(v.validate(JOB_RULES.listAll, { tenant_id: U })).toMatchObject({ tenant_id: U });
    expect(() => v.validate(JOB_RULES.id, { job_id: 'x' })).toThrow();
  });
});
