/**
 * @file    quota-rules.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the quota rules. In plain words: bodies are checked field by field, the tenant value wins over the plan, the soft limit defaults to 80 percent, and a request is judged against the limits.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-005
 * @ac       AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-04, API-USG-05
 * @subtask  ST-USG01-005-BE-04
 */


import { checkQuotaBody, decideUse, effectiveLimits, overrideProblems } from './quota-rules';

const fields = (f: () => unknown): string[] => { try { f(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((x) => x.field); } };

describe('checkQuotaBody', () => {
  it('accepts soft and hard values per limit, and an empty list', () => {
    expect(checkQuotaBody({ limits: { storage_gb: { soft: 5, hard: 10 }, pages_per_month: { hard: 900 } } })).toEqual({ storage_gb: { soft: 5, hard: 10 }, pages_per_month: { hard: 900 } });
    expect(checkQuotaBody({ limits: {} })).toEqual({});
  });
  it('names each wrong field', () => {
    expect(fields(() => checkQuotaBody('x'))).toEqual(['(body)']);
    expect(fields(() => checkQuotaBody({}))).toEqual(['limits']);
    expect(fields(() => checkQuotaBody({ limits: {}, extra: 1 }))).toEqual(['extra']);
    expect(fields(() => checkQuotaBody({ limits: { bogus: { hard: 1 } } }))).toEqual(['limits.bogus']);
    expect(fields(() => checkQuotaBody({ limits: { storage_gb: {} } }))).toEqual(['limits.storage_gb']);
    expect(fields(() => checkQuotaBody({ limits: { storage_gb: { hard: 0, soft: 1.5, mid: 3 } } }))).toEqual(['limits.storage_gb.hard', 'limits.storage_gb.soft', 'limits.storage_gb.mid']);
    expect(fields(() => checkQuotaBody({ limits: { storage_gb: { soft: 11, hard: 10 } } }))).toEqual(['limits.storage_gb.soft']);
  });
});

describe('effectiveLimits and overrideProblems', () => {
  it('takes the plan value and puts the soft limit at 80 percent', () => {
    expect(effectiveLimits({ storage_gb: 10 }, {})).toEqual([{ key: 'storage_gb', hard: 10, soft: 8, hardSource: 'plan', softSource: 'plan' }]);
  });
  it('lets the tenant value win and shows where each value comes from', () => {
    expect(effectiveLimits({ storage_gb: 10 }, { storage_gb: { hard: 20 }, pages_per_month: { hard: 7, soft: 5 } })).toEqual([
      { key: 'pages_per_month', hard: 7, soft: 5, hardSource: 'tenant', softSource: 'tenant' },
      { key: 'storage_gb', hard: 20, soft: 16, hardSource: 'tenant', softSource: 'plan' },
    ]);
  });
  it('shows no limit that neither the plan nor the tenant set, and never puts the soft limit above the hard one', () => {
    expect(effectiveLimits({}, {})).toEqual([]);
    expect(effectiveLimits({ storage_gb: 1 }, {})[0]).toMatchObject({ hard: 1, soft: 1 });
  });
  it('finds a soft limit above the hard limit that counts, or with no hard limit at all', () => {
    expect(overrideProblems({ storage_gb: 10 }, { storage_gb: { soft: 11 } }).map((p) => p.field)).toEqual(['limits.storage_gb.soft']);
    expect(overrideProblems({}, { storage_gb: { soft: 3 } }).map((p) => p.field)).toEqual(['limits.storage_gb.soft']);
    expect(overrideProblems({ storage_gb: 10 }, { storage_gb: { soft: 9 } })).toEqual([]);
  });
});

describe('decideUse', () => {
  const l = { key: 'documents_per_month' as const, hard: 100, soft: 80, hardSource: 'plan' as const, softSource: 'plan' as const };
  it('lets use below the soft limit go on', () => { expect(decideUse(l, 10, 1).state).toBe('ok'); });
  it('warns at the soft limit and still lets it go on', () => { expect(decideUse(l, 79, 1).state).toBe('warn'); });
  it('lets the request that reaches the hard limit exactly go on, and blocks the one past it with the limit named', () => {
    expect(decideUse(l, 99, 1).state).toBe('warn');
    const d = decideUse(l, 100, 1);
    expect(d.state).toBe('blocked');
    expect(d.message).toContain('documents_per_month');
    expect(d.message).toContain('raise');
  });
  it('blocks a bulk request that would pass the limit as a whole', () => { expect(decideUse(l, 90, 20).state).toBe('blocked'); });
});
