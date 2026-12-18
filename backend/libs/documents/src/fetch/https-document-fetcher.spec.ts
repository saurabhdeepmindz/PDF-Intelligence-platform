/**
 * @file    https-document-fetcher.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the web fetcher. In plain words: a file is read, the token goes in the header only, redirects and big files are refused, and a broken connection gives a plain reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-004
 * @ac       AC-ING-16, AC-ING-17, AC-ING-18, AC-ING-19, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-05
 * @subtask  ST-ING01-004-BE-02
 */


import { EventEmitter } from 'node:events';
import { FetchFailure } from '../document-ports';
import { HttpsDocumentFetcher } from './https-document-fetcher';

interface Reply { status: number; headers?: Record<string, string>; chunks?: Buffer[]; error?: boolean; stall?: boolean }
function fakeRequest(reply: Reply) {
  const seen: { url?: string; headers?: Record<string, string> } = {};
  const request = ((url: URL, options: { headers: Record<string, string> }, cb: (res: unknown) => void) => {
    seen.url = String(url); seen.headers = options.headers;
    const req = Object.assign(new EventEmitter(), { end: () => {
      if (reply.error) return setImmediate(() => req.emit('error', new Error('boom')));
      if (reply.stall) return setImmediate(() => req.emit('timeout'));
      const res = Object.assign(new EventEmitter(), { statusCode: reply.status, headers: reply.headers ?? {}, resume: () => undefined, destroy: () => undefined });
      cb(res);
      for (const c of reply.chunks ?? []) res.emit('data', c);
      return res.emit('end');
    }, destroy: () => undefined });
    return req;
  }) as never;
  return { request, seen };
}
const URL_ = new URL('https://files.example.com/a.pdf?sig=1');
const reasonOf = (p: Promise<unknown>) => p.then(() => 'OK', (e) => (e instanceof FetchFailure ? e.reason : 'OTHER'));

describe('HttpsDocumentFetcher', () => {
  it('returns the bytes and sends the token in the Authorization header only', async () => {
    const f = fakeRequest({ status: 200, chunks: [Buffer.from('%PDF-'), Buffer.from('1.7')] });
    const bytes = await new HttpsDocumentFetcher(f.request).fetch({ url: URL_, token: 'tok-1', maxBytes: 100 });
    expect(bytes.toString()).toBe('%PDF-1.7');
    expect(f.seen.headers).toMatchObject({ Authorization: 'Bearer tok-1' });
    expect(f.seen.url).not.toContain('tok-1');
  });
  it('sends no Authorization header without a token', async () => {
    const f = fakeRequest({ status: 200, chunks: [Buffer.from('x')] });
    await new HttpsDocumentFetcher(f.request).fetch({ url: URL_, maxBytes: 100 });
    expect(f.seen.headers).not.toHaveProperty('Authorization');
  });
  it('refuses a redirect, a refused credential, another status, a file that is too big and a source that does not answer', async () => {
    const run = (r: Reply) => reasonOf(new HttpsDocumentFetcher(fakeRequest(r).request).fetch({ url: URL_, token: 't', maxBytes: 5 }));
    expect(await run({ status: 302, headers: { location: 'https://x.test/' } })).toMatch(/redirects/);
    expect(await run({ status: 403 })).toMatch(/credential/);
    expect(await run({ status: 500 })).toMatch(/500/);
    expect(await run({ status: 200, headers: { 'content-length': '999' } })).toMatch(/larger/);
    expect(await run({ status: 200, chunks: [Buffer.alloc(3), Buffer.alloc(3)] })).toMatch(/larger/);
    expect(await run({ status: 200, stall: true })).toMatch(/in time/);
    expect(await run({ status: 200, error: true })).toMatch(/could not be reached/);
  });
  it('never puts the token or the address into the reason', async () => {
    const reason = await reasonOf(new HttpsDocumentFetcher(fakeRequest({ status: 200, error: true }).request).fetch({ url: URL_, token: 'tok-secret', maxBytes: 5 }));
    expect(reason).not.toMatch(/tok-secret|files\.example|sig=/);
  });
});
