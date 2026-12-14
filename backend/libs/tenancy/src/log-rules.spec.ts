/**
 * @file    log-rules.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the log rules. In plain words: the keeping time of a tenant and the list questions behave as the requirements say.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-012
 * @ac       AC-PIP-24, AC-PIP-25, AC-PIP-26, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-04
 * @tc       TC-PIP01-012-R01
 * @subtask  ST-PIP01-012-BE-04
 */


import { RequestValidator } from '@pdf/security';
import { DEFAULT_RETENTION_DAYS, LOG_RULES, keepUntil, retentionFor } from './log-rules';

const v = new RequestValidator();
describe('keeping time (FR-142.4)', () => {
  it('uses the tenant value from 7 to 3650 days, otherwise the default', () => {
    expect(retentionFor()).toBe(DEFAULT_RETENTION_DAYS);
    expect(retentionFor(7)).toBe(7);
    expect(retentionFor(3650)).toBe(3650);
    for (const bad of [6, 3651, 1.5, Number.NaN]) expect(retentionFor(bad)).toBe(DEFAULT_RETENTION_DAYS);
  });
  it('lines written before the moment are past their keeping time', () => {
    expect(keepUntil(new Date('2026-12-14T00:00:00Z'), 90).toISOString()).toBe('2026-09-15T00:00:00.000Z');
  });
});
describe('list questions', () => {
  it('accept limit, cursor, step and result and refuse anything else', () => {
    expect(v.validate(LOG_RULES.list, { limit: 200, step: 'ocr', result: 'failed' })).toMatchObject({ step: 'ocr' });
    expect(v.validate(LOG_RULES.list, { step: 'custom.stamp' })).toMatchObject({ step: 'custom.stamp' });
    for (const bad of [{ limit: 0 }, { limit: 201 }, { result: 'maybe' }, { step: 'OCR' }, { extra: 1 }]) expect(() => v.validate(LOG_RULES.list, bad)).toThrow();
  });
});
