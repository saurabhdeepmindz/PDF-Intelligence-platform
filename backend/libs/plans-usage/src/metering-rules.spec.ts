/**
 * @file    metering-rules.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the metering rules. In plain words: the month of a label, one line for each measure, the limit of a measure (storage in GB against MB), and the state of the use.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-004
 * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-PADM-16-04, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
 * @contract API-USG-06
 * @subtask  ST-USG01-004-BE-04
 */


import { METERING_RULES, periodOf, summaryLines } from './metering-rules';
import type { EffectiveLimit } from './quota-rules';

const lim = (key: EffectiveLimit['key'], hard: number, soft: number): EffectiveLimit => ({ key, hard, soft, hardSource: 'plan', softSource: 'plan' });

describe('periodOf', () => {
  it('is the month of now when no label is given, from its first day to the first day of the next', () => {
    const p = periodOf(undefined, new Date('2026-12-14T10:00:00Z'));
    expect([p.label, p.from.toISOString(), p.to.toISOString()]).toEqual(['2026-12', '2026-12-01T00:00:00.000Z', '2027-01-01T00:00:00.000Z']);
  });
  it('is the month named by a label, also in a leap year and at the end of a year', () => {
    expect(periodOf('2028-02', new Date()).to.toISOString()).toBe('2028-03-01T00:00:00.000Z');
    expect(periodOf('2026-12', new Date()).to.toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });
});

describe('summaryLines', () => {
  it('shows one line for each measure, with zero when nothing was counted', () => {
    const lines = summaryLines({});
    expect(lines.map((l) => l.metric)).toEqual(['documents', 'pages', 'ocr_pages', 'ai_tokens', 'storage_mb', 'api_calls']);
    expect(lines.every((l) => l.used === 0 && l.limit === undefined)).toBe(true);
  });
  it('sets documents and pages against their limits and says ok, warn or over', () => {
    const limits = [lim('documents_per_month', 100, 80), lim('pages_per_month', 1000, 800)];
    const by = (t: Record<string, number>) => Object.fromEntries(summaryLines(t, limits).map((l) => [l.metric, l.state]));
    expect(by({ documents: 10, pages: 900 })).toMatchObject({ documents: 'ok', pages: 'warn' });
    expect(by({ documents: 100 }).documents).toBe('warn');
    expect(by({ documents: 101 }).documents).toBe('over');
  });
  it('compares storage in MB with a limit in GB', () => {
    const l = summaryLines({ storage_mb: 9000 }, [lim('storage_gb', 10, 8)]).find((x) => x.metric === 'storage_mb');
    expect(l).toMatchObject({ used: 9000, limit: { hard: 10240, soft: 8192 }, state: 'warn' });
  });
  it('shows no limit for a measure that has none', () => {
    expect(summaryLines({ ai_tokens: 5 }, [lim('documents_per_month', 1, 1)]).find((x) => x.metric === 'ai_tokens')).toEqual({ metric: 'ai_tokens', used: 5 });
  });
});

describe('record and summary rules', () => {
  it('accepts the period label of a month only', () => {
    const ok = (p: string) => METERING_RULES.summary.period.pattern?.test(p);
    expect(ok('2026-12')).toBe(true);
    expect(ok('2026-13')).toBe(false);
    expect(ok('2026-1')).toBe(false);
    expect(ok('1999-12')).toBe(false);
  });
});
