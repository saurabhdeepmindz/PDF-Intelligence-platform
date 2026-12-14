/**
 * @file    scheduling-rules.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Tests of the scheduling rules. In plain words: lanes, ageing so no lane starves, the off-peak window and the timed start behave as the requirements say.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-009
 * @ac       AC-PIP-13, AC-PIP-14, AC-PIP-15, AC-PIP-16, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-JOB-05
 * @tc       TC-PIP01-009-R01
 * @subtask  ST-PIP01-009-BE-04
 */


import { AGING_MINUTES, DEFAULT_OFF_PEAK, dispatchOrder, isOffPeak, laneFor, nextOffPeak, rankOf, startFor, validWindow } from './scheduling-rules';

const T0 = new Date('2026-12-14T10:00:00Z');
const mins = (n: number) => new Date(T0.getTime() + n * 60_000);
const job = (id: string, priority: string, createdAt: Date, over: Record<string, unknown> = {}) => ({ id, priority, createdAt, state: 'queued', ...over });

describe('lanes (FR-139.1)', () => {
  it('uses the own lane of the tenant first, then the lane of its plan, then normal', () => {
    expect(laneFor('enterprise')).toBe('high');
    expect(laneFor('trial')).toBe('low');
    expect(laneFor('unknown-plan')).toBe('normal');
    expect(laneFor(undefined)).toBe('normal');
    expect(laneFor('trial', 'high')).toBe('high');
    expect(laneFor('enterprise', 'urgent')).toBe('high');
  });
});

describe('dispatch order and ageing (FR-139.3)', () => {
  it('takes higher lanes first and, in one lane, the older job first', () => {
    const now = mins(1);
    const order = dispatchOrder([job('c', 'low', T0), job('b', 'normal', T0), job('a2', 'high', mins(0.5)), job('a1', 'high', T0)], now).map((j) => j.id);
    expect(order).toEqual(['a1', 'a2', 'b', 'c']);
  });
  it('a waiting job gains one rank every ten minutes, so a low job passes new high work and is never starved', () => {
    const waiting = job('low', 'low', T0);
    expect(rankOf(waiting, mins(AGING_MINUTES - 1))).toBe(1);
    expect(rankOf(waiting, mins(AGING_MINUTES))).toBe(2);
    const now = mins(AGING_MINUTES * 3);
    expect(dispatchOrder([job('fresh', 'high', now), waiting], now).map((j) => j.id)).toEqual(['low', 'fresh']);
  });
  it('leaves out jobs that are not queued and jobs scheduled for later; a scheduled job ages from its start time', () => {
    const later = job('later', 'high', T0, { runAfter: mins(30) });
    const running = job('run', 'high', T0, { state: 'running' });
    expect(dispatchOrder([later, running], mins(10))).toEqual([]);
    expect(dispatchOrder([later], mins(30)).map((j) => j.id)).toEqual(['later']);
    expect(rankOf(later, mins(30))).toBe(3);
    expect(rankOf(later, mins(40))).toBe(4);
  });
});

describe('off-peak hours (FR-139.4)', () => {
  it('knows when it is off-peak, also across midnight', () => {
    expect(isOffPeak(new Date('2026-12-14T23:00:00Z'), DEFAULT_OFF_PEAK)).toBe(true);
    expect(isOffPeak(new Date('2026-12-14T03:00:00Z'), DEFAULT_OFF_PEAK)).toBe(true);
    expect(isOffPeak(new Date('2026-12-14T06:00:00Z'), DEFAULT_OFF_PEAK)).toBe(false);
    expect(isOffPeak(new Date('2026-12-14T12:00:00Z'), { startHour: 1, endHour: 5 })).toBe(false);
    expect(isOffPeak(new Date('2026-12-14T02:00:00Z'), { startHour: 1, endHour: 5 })).toBe(true);
  });
  it('finds the start of the next off-peak period, or now when it is off-peak already', () => {
    expect(nextOffPeak(new Date('2026-12-14T10:00:00Z'), DEFAULT_OFF_PEAK).toISOString()).toBe('2026-12-14T20:00:00.000Z');
    expect(nextOffPeak(new Date('2026-12-14T22:00:00Z'), DEFAULT_OFF_PEAK).toISOString()).toBe('2026-12-14T22:00:00.000Z');
    expect(nextOffPeak(new Date('2026-12-14T08:00:00Z'), { startHour: 1, endHour: 5 }).toISOString()).toBe('2026-12-15T01:00:00.000Z');
  });
  it('accepts a window of two different hours from 0 to 23 only', () => {
    expect(validWindow({ startHour: 20, endHour: 6 })).toBe(true);
    for (const bad of [{ startHour: 5, endHour: 5 }, { startHour: 24, endHour: 1 }, { startHour: 1.5, endHour: 2 }, null, 'x']) expect(validWindow(bad)).toBe(false);
  });
});

describe('startFor (FR-139.2)', () => {
  const field = (r: ReturnType<typeof startFor>) => ('problems' in r ? r.problems.map((p) => p.field) : []);
  it('starts now without a request, at the given time, or at the next off-peak period', () => {
    expect(startFor({}, T0, DEFAULT_OFF_PEAK)).toEqual({});
    expect(startFor({ runAt: '2026-12-15T09:00:00Z' }, T0, DEFAULT_OFF_PEAK)).toEqual({ at: new Date('2026-12-15T09:00:00Z') });
    expect(startFor({ offPeak: true }, T0, DEFAULT_OFF_PEAK)).toEqual({ at: new Date('2026-12-14T20:00:00Z') });
    expect(startFor({ offPeak: true }, new Date('2026-12-14T22:00:00Z'), DEFAULT_OFF_PEAK)).toEqual({});
    expect(startFor({ offPeak: false }, T0, DEFAULT_OFF_PEAK)).toEqual({});
  });
  it('refuses a time in the past, more than 30 days ahead, in a wrong format, or together with off-peak', () => {
    expect(field(startFor({ runAt: '2026-12-14T09:00:00Z' }, T0, DEFAULT_OFF_PEAK))).toEqual(['run_at']);
    expect(field(startFor({ runAt: '2027-02-01T09:00:00Z' }, T0, DEFAULT_OFF_PEAK))).toEqual(['run_at']);
    expect(field(startFor({ runAt: 'tomorrow' }, T0, DEFAULT_OFF_PEAK))).toEqual(['run_at']);
    expect(field(startFor({ runAt: '2026-12-15T09:00:00Z', offPeak: true }, T0, DEFAULT_OFF_PEAK))).toEqual(['off_peak']);
  });
});
