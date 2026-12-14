/**
 * @file    health-rules.spec.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * Tests of the health rules. In plain words: each alert line, the status roll-up and the rates.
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


import { HEALTH_LINES, alertsFor, failureRateOf, keepFrom, perMinute, statusOf } from './health-rules';

const base = { queued: 0, running: 0, completed1h: 0, failed1h: 0, oldestWaitSeconds: 0 };

describe('alertsFor', () => {
  it('raises nothing for a quiet platform and for parts that are not built yet', () => {
    expect(alertsFor(base, [{ name: 'queue', state: 'unknown' }, { name: 'api', state: 'up' }])).toEqual([]);
  });
  it('warns on a deep queue, a long wait and many failures, each only past its line', () => {
    expect(alertsFor({ ...base, queued: HEALTH_LINES.queueDepth }).map((a) => a.code)).toEqual([]);
    expect(alertsFor({ ...base, queued: HEALTH_LINES.queueDepth + 1 }).map((a) => a.code)).toEqual(['QUEUE_DEEP']);
    expect(alertsFor({ ...base, queued: 1, oldestWaitSeconds: HEALTH_LINES.oldestWaitSeconds + 1 }).map((a) => a.code)).toEqual(['WAIT_LONG']);
    expect(alertsFor({ ...base, oldestWaitSeconds: 5000 })).toEqual([]);
    expect(alertsFor({ ...base, completed1h: 8, failed1h: 2 })).toEqual([]);
    expect(alertsFor({ ...base, completed1h: 7, failed1h: 3 }).map((a) => a.code)).toEqual(['FAILURES_HIGH']);
  });
  it('does not judge the failure rate of a handful of jobs', () => {
    expect(alertsFor({ ...base, completed1h: 0, failed1h: 5 })).toEqual([]);
  });
  it('marks a part that is down as critical', () => {
    const a = alertsFor(base, [{ name: 'database', state: 'down' }]);
    expect(a).toEqual([{ code: 'COMPONENT_DOWN_DATABASE', severity: 'critical', message: 'The database is not answering.' }]);
  });
});

describe('statusOf and rates', () => {
  it('rolls up to ok, degraded or down', () => {
    expect(statusOf([])).toBe('ok');
    expect(statusOf([{ code: 'x', severity: 'warning', message: '' }])).toBe('degraded');
    expect(statusOf([{ code: 'x', severity: 'warning', message: '' }, { code: 'y', severity: 'critical', message: '' }])).toBe('down');
  });
  it('computes the failure rate and the jobs per minute', () => {
    expect(failureRateOf(base)).toBe(0);
    expect(failureRateOf({ ...base, completed1h: 3, failed1h: 1 })).toBe(0.25);
    expect(perMinute({ ...base, completed1h: 90, failed1h: 30 })).toBe(2);
  });
  it('keeps seven days of history', () => {
    expect(keepFrom(new Date('2026-12-14T00:00:00Z')).toISOString()).toBe('2026-12-07T00:00:00.000Z');
  });
});
