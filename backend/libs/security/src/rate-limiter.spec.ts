/**
 * @file    rate-limiter.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security tests of the rate limiter. In plain words: calls, request sizes and page sizes over the limit are refused with the standard headers.
 *
 * @tc       TC-PLT00-006-S03
 * @story    US-PLT00-006
 * @ac       AC-SEC-PLT-22
 * @contract none
 * @subtask  ST-PLT00-006-BE-05
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RateLimiter, CounterStore } from './rate-limiter';

function build(start = 0) {
  let now = start;
  const counts = new Map<string, { count: number; resetAt: number }>();
  const store: CounterStore = {
    hit: async (key, windowMs) => {
      const cur = counts.get(key);
      if (!cur || cur.resetAt <= now) { const n = { count: 1, resetAt: now + windowMs }; counts.set(key, n); return n; }
      cur.count += 1;
      return cur;
    },
  };
  return { limiter: new RateLimiter(store, () => now), tick: (ms: number) => { now += ms; } };
}

describe('RateLimiter', () => {
  // In plain words: the call over the limit is refused with the wait time and the standard headers; a new window starts fresh.
  it('TC-PLT00-006-S03 allows calls up to the limit, refuses the next with the headers, and allows again after the window', async () => {
    const { limiter, tick } = build();
    const rule = { limit: 3, windowSeconds: 60 };
    for (let i = 0; i < 3; i += 1) expect((await limiter.check('u1:sign-in', rule)).allowed).toBe(true);
    const refused = await limiter.check('u1:sign-in', rule);
    expect(refused).toMatchObject({ allowed: false, retryAfterSeconds: 60, headers: { 'Retry-After': '60', 'X-RateLimit-Limit': '3', 'X-RateLimit-Remaining': '0' } });
    expect((await limiter.check('u2:sign-in', rule)).allowed).toBe(true);
    tick(61_000);
    expect((await limiter.check('u1:sign-in', rule)).allowed).toBe(true);
  });

  it('TC-PLT00-006-S03 the answer to a limited sign-in does not say whether the account exists', async () => {
    const { limiter } = build();
    const rule = { limit: 1, windowSeconds: 60 };
    await limiter.check('ip:1.2.3.4:sign-in', rule);
    const refused = await limiter.check('ip:1.2.3.4:sign-in', rule);
    expect(JSON.stringify(refused)).not.toMatch(/account|user|exist/i);
  });

  // In plain words: a request over the stated size or page size is refused with the standard error.
  it('TC-PLT00-006-S03 refuses a request body or a page size over the stated limit', () => {
    const { limiter } = build();
    expect(() => limiter.assertSize(1_000, 2_000)).not.toThrow();
    expect(() => limiter.assertSize(2_001, 2_000)).toThrow('REQUEST_TOO_LARGE');
    expect(limiter.pageSize(undefined, { default: 25, max: 100 })).toBe(25);
    expect(limiter.pageSize(50, { default: 25, max: 100 })).toBe(50);
    expect(() => limiter.pageSize(101, { default: 25, max: 100 })).toThrow('PAGE_SIZE_TOO_LARGE');
    expect(() => limiter.pageSize(0, { default: 25, max: 100 })).toThrow('PAGE_SIZE_INVALID');
  });

  // In plain words: a short threat note exists for sign-in, signing, money and reassignment, with the abuse cases and the controls.
  it('TC-PLT00-006-S04 has a threat note with abuse cases and controls for each sensitive flow', () => {
    const note = readFileSync(join(__dirname, '..', '..', '..', '..', 'docs', 'foundation', 'THREAT-NOTES-v0.1.md'), 'utf8');
    for (const flow of ['Sign-in', 'Signing', 'Money', 'Reassignment']) {
      const part = note.split(/^## \d+\. /m).find((s) => s.startsWith(flow)) ?? '';
      expect(part).toContain('**Abuse cases:**');
      expect(part).toContain('**Controls:**');
      expect(part).toMatch(/AC-SEC-PLT-\d+/);
    }
  });
});
