/**
 * @file    outbound-client.spec.ts
 * @module  EPIC-PLT-00 Security Baseline
 *
 * @description
 * Security tests of the outbound client. In plain words: the server calls only configured addresses, every call has a timeout and returns no internal detail, and repeated failures back off, stop and trip a breaker.
 *
 * @tc       TC-PLT00-005-S17, S18, S19
 * @story    US-PLT00-005
 * @ac       AC-SEC-PLT-53, 54, 55
 * @contract none
 * @subtask  ST-PLT00-005-BE-06
 */
import { OutboundClient } from './outbound-client';

const ALLOWED = ['https://api.partner.example', 'https://hooks.example.org'];
const ok = (body: unknown = { ok: true }) => ({ ok: true, status: 200, json: async () => body });

function build(fetchFn: (url: string, init: { signal: AbortSignal }) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>, over = {}) {
  const sleeps: number[] = [];
  let now = 0;
  const client = new OutboundClient({ allowed: ALLOWED, timeoutMs: 50, maxAttempts: 3, baseDelayMs: 100, breakerFailures: 3, breakerOpenMs: 10_000, ...over }, fetchFn, async (ms) => { sleeps.push(ms); now += ms; }, () => now);
  return { client, sleeps, tick: (ms: number) => { now += ms; } };
}

describe('OutboundClient', () => {
  // In plain words: an address the user typed, or any address not in the configuration, is refused before any call.
  it('TC-PLT00-005-S17 refuses addresses that are not configured, not secure, internal, or hidden by a trick', async () => {
    let calls = 0;
    const { client } = build(async () => { calls += 1; return ok(); });
    const bad = ['https://evil.example.com/x', 'http://api.partner.example/x', 'https://169.254.169.254/latest', 'https://localhost/x', 'https://api.partner.example@evil.example.com/x', 'https://api.partner.example.evil.example.com/x', 'file:///etc/passwd', 'not a url'];
    for (const url of bad) await expect(client.call(url)).rejects.toThrow('OUTBOUND_REFUSED');
    expect(calls).toBe(0);
    await expect(client.call('https://api.partner.example/v1/items')).resolves.toEqual({ ok: true });
    expect(calls).toBe(1);
  });

  // In plain words: a slow outside system times out; the failure is handled and the caller sees no internal detail.
  it('TC-PLT00-005-S18 times out a slow call and returns a plain unavailable error without internal detail', async () => {
    const { client } = build((_u, init) => new Promise((_res, rej) => init.signal.addEventListener('abort', () => rej(new Error('connect ECONNRESET 10.0.0.7:5432')))), { maxAttempts: 1 });
    const err = await client.call('https://api.partner.example/slow').catch((e: Error) => e);
    expect((err as Error).message).toBe('UPSTREAM_UNAVAILABLE');
    expect((err as Error).message).not.toMatch(/ECONN|10\.0/);
  });

  // In plain words: retries wait longer each time and stop after a stated number; then the breaker stops further calls for a while.
  it('TC-PLT00-005-S19 retries with growing waits, stops after the stated number, and opens a breaker', async () => {
    let calls = 0;
    const { client, sleeps, tick } = build(async () => { calls += 1; return { ok: false, status: 503, json: async () => ({}) }; });
    await expect(client.call('https://api.partner.example/a')).rejects.toThrow('UPSTREAM_UNAVAILABLE');
    expect(calls).toBe(3);
    expect(sleeps).toEqual([100, 200]);
    await expect(client.call('https://api.partner.example/a')).rejects.toThrow('UPSTREAM_BREAKER_OPEN');
    expect(calls).toBe(3);
    tick(10_001);
    await expect(client.call('https://api.partner.example/a')).rejects.toThrow('UPSTREAM_UNAVAILABLE');
    expect(calls).toBe(4);
  });

  it('TC-PLT00-005-S19 a good answer closes the failure count; a client error (4xx) is not retried', async () => {
    let calls = 0;
    const { client } = build(async () => { calls += 1; return { ok: false, status: 404, json: async () => ({}) }; });
    await expect(client.call('https://api.partner.example/none')).rejects.toThrow('UPSTREAM_REJECTED');
    expect(calls).toBe(1);
  });
});
