/**
 * @file    idempotency.interceptor.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security test of the idempotency interceptor. In plain words: an action sent twice (double click, retry, replay) has no second effect; the second call gets the first result.
 *
 * @tc       TC-PLT00-006-S02
 * @story    US-PLT00-006
 * @ac       AC-SEC-PLT-21
 * @contract none
 * @subtask  ST-PLT00-006-BE-04
 */
import { IdempotencyInterceptor, IdempotencyStore } from './idempotency.interceptor';

function build() {
  const rows = new Map<string, { state: 'running' | 'done'; result?: unknown }>();
  const store: IdempotencyStore = {
    begin: async (k) => { const r = rows.get(k); if (r) return r; rows.set(k, { state: 'running' }); return undefined; },
    finish: async (k, result) => { rows.set(k, { state: 'done', result }); },
    forget: async (k) => { rows.delete(k); },
  };
  let runs = 0;
  return { guard: new IdempotencyInterceptor(store), run: async () => { runs += 1; return { id: runs }; }, runs: () => runs };
}

describe('IdempotencyInterceptor', () => {
  // In plain words: the same key twice means one effect; the second caller gets the first answer.
  it('TC-PLT00-006-S02 runs the action once and returns the first result to a repeat with the same key', async () => {
    const b = build();
    const first = await b.guard.intercept('t1', 'k-1', b.run);
    const second = await b.guard.intercept('t1', 'k-1', b.run);
    expect(second).toEqual(first);
    expect(b.runs()).toBe(1);
    await b.guard.intercept('t1', 'k-2', b.run);
    await b.guard.intercept('t2', 'k-1', b.run);
    expect(b.runs()).toBe(3);
  });

  it('TC-PLT00-006-S02 a double click at the same moment runs once and refuses the second as in progress', async () => {
    const b = build();
    const results = await Promise.allSettled([b.guard.intercept('t1', 'k', b.run), b.guard.intercept('t1', 'k', b.run)]);
    expect(b.runs()).toBe(1);
    expect(results.filter((r) => r.status === 'rejected')).toHaveLength(1);
    expect((results.find((r) => r.status === 'rejected') as PromiseRejectedResult).reason.message).toBe('IDEMPOTENT_REQUEST_IN_PROGRESS');
  });

  it('TC-PLT00-006-S02 a failed action can be retried with the same key; a missing key is refused', async () => {
    const b = build();
    await expect(b.guard.intercept('t1', 'k', async () => { throw new Error('boom'); })).rejects.toThrow('boom');
    await expect(b.guard.intercept('t1', 'k', b.run)).resolves.toEqual({ id: 1 });
    await expect(b.guard.intercept('t1', undefined, b.run)).rejects.toThrow('IDEMPOTENCY_KEY_REQUIRED');
  });
});
