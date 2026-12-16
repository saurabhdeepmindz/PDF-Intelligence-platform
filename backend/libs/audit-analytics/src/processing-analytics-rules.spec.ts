/**
 * @file    processing-analytics-rules.spec.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Tests of the processing analytics rules. In plain words: the month is read in UTC, the rates are worked out over ended work only, and a missing figure is none, not zero.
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


import { figuresOf, monthOf, ocrShare, seconds } from './processing-analytics-rules';

describe('monthOf', () => {
  it('reads a label, or the month of the clock, in UTC', () => {
    expect(monthOf('2026-12', new Date())).toEqual({ label: '2026-12', from: new Date('2026-12-01T00:00:00Z'), to: new Date('2027-01-01T00:00:00Z') });
    expect(monthOf(undefined, new Date('2026-03-31T23:59:59Z')).label).toBe('2026-03');
    expect(monthOf(undefined, new Date('2026-04-01T00:00:00Z')).label).toBe('2026-04');
  });
});

describe('figuresOf', () => {
  it('counts every job but works the rates over the ended ones only', () => {
    expect(figuresOf({ queued: 2, running: 1, succeeded: 6, failed: 2, cancelled: 4 })).toEqual({ jobs: 15, succeeded: 6, failed: 2, cancelled: 4, inProgress: 3, successRate: 75, failureRate: 25 });
  });
  it('gives no rate when nothing has ended', () => {
    expect(figuresOf({ queued: 3, running: 0, succeeded: 0, failed: 0, cancelled: 1 })).toMatchObject({ successRate: null, failureRate: null, jobs: 4 });
    expect(figuresOf({ queued: 0, running: 0, succeeded: 0, failed: 0, cancelled: 0 }).jobs).toBe(0);
  });
  it('rounds to one decimal', () => {
    expect(figuresOf({ queued: 0, running: 0, succeeded: 1, failed: 2, cancelled: 0 })).toMatchObject({ successRate: 33.3, failureRate: 66.7 });
  });
});

describe('ocrShare and seconds', () => {
  it('is none when no page was counted and never above 100', () => {
    expect(ocrShare(0, 0)).toBeNull();
    expect(ocrShare(30, 120)).toBe(25);
    expect(ocrShare(500, 100)).toBe(100);
  });
  it('rounds seconds to one decimal and keeps none as none', () => {
    expect(seconds(12.345)).toBe(12.3);
    expect(seconds(null)).toBeNull();
    expect(seconds(Number.NaN)).toBeNull();
  });
});
