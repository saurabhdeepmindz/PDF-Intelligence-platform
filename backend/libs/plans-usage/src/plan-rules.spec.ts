/**
 * @file    plan-rules.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the plan rules. In plain words: bodies are checked field by field, a waiting change takes effect on the first day of the next month, and the plan needed for a feature is the smallest one that has it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-04
 */


import { RequestValidator } from '@pdf/security';
import { checkChange, checkCreate, effectiveOf, planNeededFor, startOfNextPeriod } from './plan-rules';

const v = new RequestValidator();
const fields = (f: () => unknown): string[] => { try { f(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((x) => x.field); } };

describe('checkCreate', () => {
  it('accepts a code and a name, with features and limits optional', () => {
    expect(checkCreate(v, { code: 'basic', name: 'Basic' })).toEqual({ code: 'basic', name: 'Basic', features: [], limits: {} });
    expect(checkCreate(v, { code: 'pro-1', name: 'Pro', features: ['search', 'review'], limits: { documents_per_month: 1000 } }).features).toEqual(['search', 'review']);
  });
  it('names each wrong field', () => {
    expect(fields(() => checkCreate(v, { code: 'Bad Code', name: 'x' }))).toEqual(['code', 'name']);
    expect(fields(() => checkCreate(v, { code: 'ok', name: 'Okay', features: ['nope'] }))).toEqual(['features']);
    expect(fields(() => checkCreate(v, { code: 'ok', name: 'Okay', features: ['search', 'search'] }))).toEqual(['features']);
    expect(fields(() => checkCreate(v, { code: 'ok', name: 'Okay', features: 'search' }))).toEqual(['features']);
    expect(fields(() => checkCreate(v, { code: 'ok', name: 'Okay', limits: { storage_gb: 0, bogus: 1, pages_per_month: 1.5 } }))).toEqual(['limits.storage_gb', 'limits.bogus', 'limits.pages_per_month']);
    expect(fields(() => checkCreate(v, { code: 'ok', name: 'Okay', extra: 1 }))).toEqual(['extra']);
    expect(fields(() => checkCreate(v, 'text'))).toEqual(['(body)']);
  });
});

describe('checkChange', () => {
  it('defaults to a change at once and needs something to change', () => {
    expect(checkChange(v, { name: 'New name' })).toMatchObject({ name: 'New name', apply: 'now' });
    expect(fields(() => checkChange(v, {}))).toEqual(['(body)']);
    expect(fields(() => checkChange(v, { apply: 'now' }))).toEqual(['(body)']);
  });
  it('lets features and limits wait for the next period but not the status', () => {
    expect(checkChange(v, { features: ['search'], apply: 'next_period' }).apply).toBe('next_period');
    expect(fields(() => checkChange(v, { status: 'retired', apply: 'next_period' }))).toEqual(['status']);
    expect(fields(() => checkChange(v, { apply: 'later', name: 'Okay' }))).toEqual(['apply']);
  });
});

describe('period and effect', () => {
  const plan = { code: 'a', name: 'A', features: ['search'], limits: {}, status: 'active' };
  it('starts the next period on the first of next month, also across a year', () => {
    expect(startOfNextPeriod(new Date('2026-12-14T10:00:00Z')).toISOString()).toBe('2027-01-01T00:00:00.000Z');
    expect(startOfNextPeriod(new Date('2026-03-31T23:59:59Z')).toISOString()).toBe('2026-04-01T00:00:00.000Z');
  });
  it('applies a waiting change only from its day', () => {
    const waiting = { ...plan, pending: { name: 'B', features: ['search', 'review'] as never }, pendingFrom: new Date('2027-01-01T00:00:00Z') };
    expect(effectiveOf(waiting, new Date('2026-12-31T23:59:59Z')).name).toBe('A');
    const after = effectiveOf(waiting, new Date('2027-01-01T00:00:00Z'));
    expect(after).toMatchObject({ name: 'B', features: ['search', 'review'] });
    expect(after.pending).toBeUndefined();
  });
  it('names the smallest active plan that has a feature', () => {
    const plans = [{ ...plan, code: 'big', name: 'Big', features: ['search', 'review', 'webhooks'] }, { ...plan, code: 'mid', name: 'Mid', features: ['search', 'webhooks'] }, { ...plan, code: 'old', name: 'Old', features: ['webhooks'], status: 'retired' }];
    expect(planNeededFor('webhooks', plans, new Date())?.code).toBe('mid');
    expect(planNeededFor('review', plans, new Date())?.code).toBe('big');
    expect(planNeededFor('private_models', plans, new Date())).toBeUndefined();
  });
});
