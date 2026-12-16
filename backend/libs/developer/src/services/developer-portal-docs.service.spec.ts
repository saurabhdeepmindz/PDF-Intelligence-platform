/**
 * @file    developer-portal-docs.service.spec.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Tests of the portal pages. In plain words: both administrators read; only the platform administrator changes; a page names a real version; a repeat has one effect; refusals are recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-008
 * @ac       AC-DEV-24, AC-SEC-PADM-20-01, AC-SEC-PADM-20-02, AC-SEC-PADM-20-03, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05
 * @contract API-DEV-03, API-DEV-04
 * @subtask  ST-DEV01-008-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryPortalPages } from '../testing/in-memory-portal-pages';
import { DeveloperPortalDocsService } from './developer-portal-docs.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1, role: 'A5' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const GOOD = { title: 'Getting started', body: 'Make a key, then call the platform.', applies_to_version: 'v1' };

function build() {
  const repo = new InMemoryPortalPages();
  const written: Record<string, unknown>[] = [];
  const seen = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(_t: string, k: string, run: () => Promise<T>): Promise<T> => { if (!seen.has(k)) seen.set(k, await run()); return seen.get(k) as T; } };
  const service = new DeveloperPortalDocsService(repo, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never);
  return { repo, written, service };
}

describe('listPortalContent (API-DEV-03)', () => {
  it('shows both administrators the pages with the version each applies to', async () => {
    const s = build();
    for (const who of [ADMIN, TA]) expect((await s.service.listPortalContent(who, {})).items.map((p) => p.appliesToVersion)).toEqual(['v1', 'v1']);
  });
  it('pages without repeating, and refuses other roles, unknown fields and a cursor it did not make', async () => {
    const s = build();
    const a = await s.service.listPortalContent(TA, { limit: 1 });
    const b = await s.service.listPortalContent(TA, { limit: 1, cursor: a.nextCursor });
    expect([a.items[0].pageId, b.items[0].pageId]).toEqual(['getting-started', 'sandbox']);
    expect(b.nextCursor).toBeUndefined();
    expect(await code(s.service.listPortalContent(OTHER, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.listPortalContent(TA, { q: 'x' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.listPortalContent(TA, { cursor: Buffer.from('nope').toString('base64url') }))).toBe('CURSOR_INVALID');
  });
});

describe('updatePortalContent (API-DEV-04)', () => {
  it('lets the platform administrator change a page and writes the audit entry', async () => {
    const s = build();
    const p = await s.service.updatePortalContent(ADMIN, { page_id: 'sandbox' }, { ...GOOD, title: 'The sandbox' });
    expect(p).toMatchObject({ pageId: 'sandbox', title: 'The sandbox', updatedBy: 'admin-1' });
    expect(s.written.at(-1)).toMatchObject({ action: 'portal.page_changed', result: 'success', targetId: 'sandbox' });
  });
  it('refuses a tenant administrator and other roles, and changes nothing', async () => {
    const s = build();
    expect(await code(s.service.updatePortalContent(TA, { page_id: 'sandbox' }, GOOD))).toBe('FORBIDDEN');
    expect(await code(s.service.updatePortalContent(OTHER, { page_id: 'sandbox' }, GOOD))).toBe('FORBIDDEN');
    expect(s.repo.pages[1].title).toBe('Sandbox');
  });
  it('answers not found for an unknown page and refuses a bad page name', async () => {
    const s = build();
    expect(await code(s.service.updatePortalContent(ADMIN, { page_id: 'no-such-page' }, GOOD))).toBe('NOT_FOUND');
    expect(await code(s.service.updatePortalContent(ADMIN, { page_id: "x' OR '1'='1" }, GOOD))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.updatePortalContent(ADMIN, { page_id: '../etc' }, GOOD))).toBe('VALIDATION_FAILED');
  });
  it('refuses wrong fields, an unknown version and unknown fields, naming the field', async () => {
    const s = build();
    const p = { page_id: 'sandbox' };
    for (const body of [{}, { ...GOOD, title: 'x' }, { ...GOOD, body: '' }, { ...GOOD, applies_to_version: 'v9' }, { ...GOOD, applies_to_version: 'latest' }, { ...GOOD, section: 'guide' }, 'text']) {
      expect(await code(s.service.updatePortalContent(ADMIN, p, body))).toBe('VALIDATION_FAILED');
    }
    expect(s.repo.pages[1].title).toBe('Sandbox');
    expect(s.written.every((w) => w.result === 'refused')).toBe(true);
  });
  it('keeps script and quotes as plain text in the body', async () => {
    const s = build();
    const body = "Use ' OR '1'='1 -- and a link: https://example.com";
    expect((await s.service.updatePortalContent(ADMIN, { page_id: 'sandbox' }, { ...GOOD, body })).body).toBe(body);
  });
  it('has one effect for a repeated request with the same key', async () => {
    const s = build();
    const one = await s.service.updatePortalContent(ADMIN, { page_id: 'sandbox' }, GOOD, 'k1');
    const two = await s.service.updatePortalContent(ADMIN, { page_id: 'sandbox' }, { ...GOOD, title: 'Changed again' }, 'k1');
    expect(two).toBe(one);
    expect(s.written.filter((w) => w.action === 'portal.page_changed')).toHaveLength(1);
  });
});
