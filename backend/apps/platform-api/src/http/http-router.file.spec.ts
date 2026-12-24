/**
 * @file    http-router.file.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of how the router sends a file. In plain words: these tests prove that a file answer is sent as bytes with the type, a safe download name and no-sniff headers, and that an answer without a file stays JSON.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/http/http-router.file.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-004
 * @ac       AC-PUB-15, AC-PUB-16, AC-PUB-17, AC-PUB-18, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-15
 * @subtask  ST-PUB01-004-BE-01
 */


import http from 'http';
import type { AddressInfo } from 'net';
import { HttpRouter } from './http-router';
import type { ApiAnswer } from './api-failure';

const ID = '11111111-1111-4111-8111-111111111111';
const BYTES = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x00, 0xff, 0x0d, 0x0a]);

function server(answer: ApiAnswer) {
  const controller = new Proxy({}, { get: () => async () => answer }) as unknown as ConstructorParameters<typeof HttpRouter>[0];
  const router = new HttpRouter(controller, 'test');
  return http.createServer((q, r) => { void router.handle(q, r); });
}
async function get(s: http.Server, path: string) {
  await new Promise<void>((r) => s.listen(0, '127.0.0.1', r));
  const res = await fetch(`http://127.0.0.1:${(s.address() as AddressInfo).port}${path}`);
  const body = Buffer.from(await res.arrayBuffer());
  await new Promise<void>((r) => s.close(() => r()));
  return { status: res.status, headers: res.headers, body };
}

describe('HttpRouter file answers (US-PUB01-004)', () => {
  it('sends the bytes unchanged with the type, the length, a download name and no-sniff', async () => {
    const r = await get(server({ status: 200, body: {}, file: { contentType: 'application/pdf', name: 'Bye-laws 2026.pdf', bytes: BYTES } }), `/api/v1/published/${ID}/file`);
    expect(r.status).toBe(200);
    expect(r.body.equals(BYTES)).toBe(true);
    expect(r.headers.get('content-type')).toBe('application/pdf');
    expect(r.headers.get('content-length')).toBe(String(BYTES.length));
    expect(r.headers.get('content-disposition')).toBe('attachment; filename="Bye-laws_2026.pdf"');
    expect(r.headers.get('x-content-type-options')).toBe('nosniff');
    expect(r.headers.get('cache-control')).toBe('no-store');
  });
  it('makes a hostile name safe and sends any other type as a plain download', async () => {
    const r = await get(server({ status: 200, body: {}, file: { contentType: 'application/x-msdownload', name: '"><img src=x onerror=y>.html\r\nSet-Cookie: a=b', bytes: BYTES } }), `/api/v1/published/${ID}/file`);
    expect(r.headers.get('content-type')).toBe('application/octet-stream');
    expect(r.headers.get('content-disposition')).toMatch(/^attachment; filename="[A-Za-z0-9._-]+"$/);
    expect(r.headers.get('set-cookie')).toBeNull();
  });
  it('keeps an answer without a file as JSON', async () => {
    const r = await get(server({ status: 404, body: { error: { code: 'NOT_FOUND' } } }), `/api/v1/published/${ID}/file`);
    expect(r.status).toBe(404);
    expect(r.headers.get('content-type')).toContain('application/json');
  });
});
