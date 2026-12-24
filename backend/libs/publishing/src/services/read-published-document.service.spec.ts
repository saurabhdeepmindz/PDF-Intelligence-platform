/**
 * @file    read-published-document.service.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the read of a published document. In plain words: these tests prove that only a document that is published now, still the approved version and open to the reader is given, that the answer is built again for every request, and that a refusal is recorded without names.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/read-published-document.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-003
 * @ac       AC-PUB-10, AC-PUB-11, AC-PUB-12, AC-PUB-13, AC-PUB-14, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-14
 * @subtask  ST-PUB01-003-BE-02
 */


import type { Caller } from '@pdf/tenancy';
import type { PublicationRow } from '../repositories/publish-unpublish';
import type { ScheduleRow } from '../repositories/scheduled-publishing-expiry';
import { PublishedGate } from './published-gate';
import { ReadPublishedDocumentService } from './read-published-document.service';
import type { ApprovedContent } from './read-published-document.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const READER: Caller = { userId: 'app-1', tenantId: T1, role: 'A5' };
const OTHER: Caller = { userId: 'app-2', tenantId: T2, role: 'A5' };
const NOW = new Date('2026-12-24T10:00:00Z');
const P = { document_id: DOC };
const code = async (p: Promise<unknown>): Promise<string> => { try { await p; return 'none'; } catch (e) { return (e as Error).message; } };

function setup() {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const state = {
    publication: { status: 'published', version: 2, revision: 5, publishedAt: new Date('2026-12-20T08:00:00Z') } as Partial<PublicationRow> | undefined,
    schedule: undefined as Partial<ScheduleRow> | undefined,
    content: { status: 'approved', version: 2, revision: 5, title: 'Bye-laws', nodes: [{ id: 'n1', parentId: null, level: 1, order: 1, number: '1', title: 'Scope', text: 'All members.', page: 1 }] } as ApprovedContent | undefined,
    allowed: true, controls: { download: true, print: false, copy: true }, asked: [] as unknown[],
  };
  const gate = new PublishedGate(
    { find: async (t: string, id: string) => (t === T1 && id === DOC ? (state.publication as PublicationRow | undefined) : undefined), save: async () => undefined },
    { find: async (t: string, id: string) => (t === T1 && id === DOC ? (state.schedule as ScheduleRow | undefined) : undefined) } as never,
    { mayOpen: async (...a: unknown[]) => { state.asked.push(a); return state.allowed; } },
    audit, () => NOW);
  const svc = new ReadPublishedDocumentService(
    gate,
    { find: async (t: string, id: string) => (t === T1 && id === DOC ? state.content : undefined) },
    { of: async () => state.controls },
    { of: async () => ({ textColour: '#1A1A1A', backgroundColour: '#FFFFFF', font: 'serif', logoUrl: '', productName: 'PDF Intelligence', mainColour: '#00646B' }) });
  return { svc, state, written };
}

describe('ReadPublishedDocumentService (US-PUB01-003)', () => {
  it('gives the kept sections, the controls and the theme of a published document (AC-PUB-10, AC-PUB-12)', async () => {
    const { svc, state } = setup();
    const a = await svc.readPublished(READER, P, { reader_roles: 'Doctor' });
    expect(a).toMatchObject({ documentId: DOC, title: 'Bye-laws', version: 2, revision: 5, controls: { download: true, print: false, copy: true }, theme: { font: 'serif' } });
    expect(a.nodes).toHaveLength(1);
    expect(state.asked).toEqual([[T1, DOC, { roles: ['Doctor'], groups: [] }]]);
  });
  it('does not find a document that was never published, was taken off, or has expired (AC-PUB-11)', async () => {
    const a = setup(); a.state.publication = undefined;
    expect(await code(a.svc.readPublished(READER, P, {}))).toBe('NOT_FOUND');
    for (const status of ['unpublished', 'expired'] as const) { const b = setup(); b.state.publication = { ...b.state.publication, status }; expect(await code(b.svc.readPublished(READER, P, {}))).toBe('NOT_FOUND'); }
  });
  it('honours an expiry moment that has passed even before the scheduled job marked it, and a later one still lets the reader in', async () => {
    const a = setup(); a.state.schedule = { expireAt: new Date('2026-12-24T10:00:00Z') };
    expect(await code(a.svc.readPublished(READER, P, {}))).toBe('NOT_FOUND');
    const b = setup(); b.state.schedule = { expireAt: new Date('2026-12-24T10:00:01Z') };
    expect(await code(b.svc.readPublished(READER, P, {}))).toBe('none');
  });
  it('refuses a reader outside the audience, records counts only, and never reads the content (AC-PUB-13)', async () => {
    const { svc, state, written } = setup(); state.allowed = false; state.content = undefined;
    expect(await code(svc.readPublished(READER, P, { reader_roles: 'Visitor,Guest', reader_groups: 'Front desk' }))).toBe('FORBIDDEN');
    expect(written).toEqual([expect.objectContaining({ action: 'publication.read_refused', result: 'refused', detail: { code: 'FORBIDDEN', roles: 2, groups: 1 } })]);
    expect(JSON.stringify(written)).not.toContain('Visitor');
  });
  it('does not give content that is no longer the approved version that was published (AC-PUB-14)', async () => {
    for (const change of [{ status: 'open' }, { revision: 6 }, { version: 3 }]) { const { svc, state } = setup(); state.content = { ...(state.content as ApprovedContent), ...change }; expect(await code(svc.readPublished(READER, P, {}))).toBe('NOT_FOUND'); }
    const none = setup(); none.state.content = undefined; expect(await code(none.svc.readPublished(READER, P, {}))).toBe('NOT_FOUND');
  });
  it('reads the audience, the controls and the publication again for every request', async () => {
    const { svc, state } = setup();
    expect(await code(svc.readPublished(READER, P, {}))).toBe('none');
    state.allowed = false; expect(await code(svc.readPublished(READER, P, {}))).toBe('FORBIDDEN');
    state.allowed = true; state.controls = { download: false, print: false, copy: false };
    expect((await svc.readPublished(READER, P, {})).controls.download).toBe(false);
    state.publication = { ...state.publication, status: 'unpublished' }; expect(await code(svc.readPublished(READER, P, {}))).toBe('NOT_FOUND');
  });
  it('stops at the wall of the tenant, at an unknown or malformed identifier, and at a caller without a tenant', async () => {
    const { svc } = setup();
    expect(await code(svc.readPublished(OTHER, P, {}))).toBe('NOT_FOUND');
    for (const id of [undefined, 'not-an-id', '../etc/passwd', 5, '99999999-9999-4999-8999-999999999999']) expect(await code(svc.readPublished(READER, { document_id: id }, {}))).toBe('NOT_FOUND');
    expect(await code(svc.readPublished(READER, undefined, {}))).toBe('NOT_FOUND');
    expect(await code(svc.readPublished({ userId: 'admin', tenantId: '', role: 'A3' }, P, {}))).toBe('FORBIDDEN');
  });
  it('refuses a bad reader in the query before anything is read (AC-SEC-PUB-02)', async () => {
    const { svc, state } = setup();
    expect(await code(svc.readPublished(READER, P, { reader_roles: '<script>' }))).toBe('VALIDATION_FAILED');
    expect(await code(svc.readPublished(READER, P, { tenant_id: T2 }))).toBe('VALIDATION_FAILED');
    expect(state.asked).toEqual([]);
  });
});
