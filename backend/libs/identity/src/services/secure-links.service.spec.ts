/**
 * @file    secure-links.service.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the secure link service. In plain words: these tests prove a link is made for one document of the caller own tenant, opens that document until it ends or is cancelled, says why it is refused, stays inside one tenant, and records every use.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-013-S02, J01
 * @story    US-IDN01-013
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-02
 */

import { randomBytes } from 'node:crypto';
import { RequestValidator } from '@pdf/security';
import { InMemorySecureLinks } from '../testing/in-memory-secure-links';
import { KeyRing, SecretKey } from './encryption.rules';
import { SecureLinksService } from './secure-links.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const DOC = '00000000-0000-4000-8000-0000000d0c01';
const MISSING = '00000000-0000-4000-8000-0000000d0cff';
const TA1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, sessionId: 's1', role: 'A4' };
const TA2 = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: T2, sessionId: 's2', role: 'A4' };
const PLATFORM = { userId: 'u0', tenantId: 'platform', sessionId: 's0', role: 'A3' };

function build(opts: { status?: string; auditDown?: boolean } = {}) {
  const repo = new InMemorySecureLinks();
  let clock = new Date('2026-12-14T10:00:00Z');
  const rows: Record<string, unknown>[] = [];
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const audit = { write: async (e: Record<string, unknown>) => { if (opts.auditDown) throw new Error('AUDIT_DOWN'); rows.push(e); } };
  const docs = { describe: async (_t: string, d: string) => (d === DOC ? { name: 'a.pdf', contentType: 'application/pdf', size: 10 } : undefined) };
  const ring = new KeyRing([new SecretKey('k1', randomBytes(32))], 'k1');
  const service = new SecureLinksService(repo, docs, ring, { statusOf: async () => opts.status ?? 'active' }, new RequestValidator(), audit as never, idem, () => clock);
  return { service, repo, rows, advance: (minutes: number) => { clock = new Date(clock.getTime() + minutes * 60_000); } };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fields = (p: Promise<unknown>) => p.then(() => [] as string[], (e: { fields?: { field: string }[]; message: string }) => e.fields?.map((f) => f.field) ?? [e.message]);
const make = (s: ReturnType<typeof build>, over: Record<string, unknown> = {}) => s.service.createSignedLink(TA1, { document_id: DOC }, { purpose: 'download', ...over });

describe('SecureLinksService', () => {
  it('makes a link that ends after the asked minutes (15 by default) and opens the document until then', async () => {
    const s = build();
    const l = await make(s);
    expect(l.expiresAt.toISOString()).toBe('2026-12-14T10:15:00.000Z');
    expect(await s.service.downloadByLink(l.token)).toMatchObject({ documentId: DOC, purpose: 'download', info: { name: 'a.pdf' } });
    s.advance(14);
    expect(await code(s.service.downloadByLink(l.token))).toBe('OK');
    s.advance(2);
    expect(await code(s.service.downloadByLink(l.token))).toBe('LINK_EXPIRED');
    expect((await make(s, { expires_in_minutes: 60, purpose: 'preview' })).expiresAt.toISOString()).toBe('2026-12-14T11:16:00.000Z');
  });
  it('records the making and every use, with the link and document and never the link text', async () => {
    const s = build();
    const l = await make(s);
    await s.service.downloadByLink(l.token);
    await s.service.downloadByLink(l.token);
    expect(s.rows.map((r) => `${r.action}:${r.result}`)).toEqual(['link.created:success', 'link.used:success', 'link.used:success']);
    expect(JSON.stringify(s.rows)).not.toContain(l.token);
    expect((await s.repo.find(T1, l.linkId))?.useCount).toBe(2);
  });
  it('an altered or foreign link is refused as altered; a cancelled one as cancelled; both are named', async () => {
    const s = build();
    const l = await make(s);
    const parts = l.token.split('.');
    expect(await code(s.service.downloadByLink(`${parts.slice(0, 3).join('.')}.AAAA`))).toBe('LINK_ALTERED');
    expect(await code(s.service.downloadByLink('x'.repeat(30)))).toBe('LINK_ALTERED');
    expect(await code(s.service.downloadByLink(undefined))).toBe('LINK_ALTERED');
    expect(await code(s.service.downloadByLink('a'.repeat(701)))).toBe('LINK_ALTERED');
    await s.service.cancelLink(TA1, l.linkId);
    expect(await code(s.service.downloadByLink(l.token))).toBe('LINK_CANCELLED');
    expect(s.rows.at(-1)).toMatchObject({ action: 'link.used', result: 'refused', detail: { code: 'LINK_CANCELLED' } });
  });
  it('a link made for one tenant cannot be cancelled through another; the document must exist', async () => {
    const s = build();
    const l = await make(s);
    expect(await code(s.service.cancelLink(TA2, l.linkId))).toBe('NOT_FOUND');
    expect(await code(s.service.cancelLink(TA1, l.linkId))).toBe('OK');
    expect(await code(s.service.cancelLink(TA1, l.linkId))).toBe('NOT_FOUND');
    expect(await code(s.service.createSignedLink(TA1, { document_id: MISSING }, { purpose: 'download' }))).toBe('NOT_FOUND');
  });
  it('refuses bad ids and bad bodies with the field named; nothing is stored', async () => {
    const s = build();
    expect(await fields(s.service.createSignedLink(TA1, { document_id: 'not-an-id' }, { purpose: 'download' }))).toEqual(['document_id']);
    for (const [body, name] of [[{}, 'purpose'], [{ purpose: 'delete' }, 'purpose'], [{ purpose: 'download', expires_in_minutes: 0 }, 'expires_in_minutes'], [{ purpose: 'download', expires_in_minutes: 99999 }, 'expires_in_minutes'], [{ purpose: 'download', admin: true }, 'admin']] as const) {
      expect(await fields(s.service.createSignedLink(TA1, { document_id: DOC }, body))).toEqual([name]);
    }
    expect(s.repo.rows.size).toBe(0);
  });
  it('the same key twice makes one link; a platform administrator and a stopped tenant are refused; no audit means no link', async () => {
    const s = build();
    const a = await s.service.createSignedLink(TA1, { document_id: DOC }, { purpose: 'download' }, 'k1');
    expect(await s.service.createSignedLink(TA1, { document_id: DOC }, { purpose: 'download' }, 'k1')).toEqual(a);
    expect(s.repo.rows.size).toBe(1);
    expect(await code(s.service.createSignedLink(PLATFORM, { document_id: DOC }, { purpose: 'download' }))).toBe('FORBIDDEN');
    expect(await code(make(build({ status: 'deleting' })))).toBe('TRANSITION_REFUSED');
    const down = build({ auditDown: true });
    expect(await code(make(down))).toBe('AUDIT_DOWN');
    expect(down.repo.rows.size).toBe(0);
  });
  it('a link whose row is missing is not found', async () => {
    const s = build();
    const l = await make(s);
    s.repo.rows.clear();
    expect(await code(s.service.downloadByLink(l.token))).toBe('NOT_FOUND');
  });
});
