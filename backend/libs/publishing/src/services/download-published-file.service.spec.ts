/**
 * @file    download-published-file.service.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the download of the original file. In plain words: these tests prove that the file is given only for a document published now, to a reader in the audience, when download is allowed, that each download is recorded without the file or its name, and that every condition is read again for each request.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/download-published-file.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-004
 * @ac       AC-PUB-15, AC-PUB-16, AC-PUB-17, AC-PUB-18, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-15
 * @subtask  ST-PUB01-004-BE-02
 */


import type { Caller } from '@pdf/tenancy';
import type { PublicationRow } from '../repositories/publish-unpublish';
import type { ScheduleRow } from '../repositories/scheduled-publishing-expiry';
import { PublishedGate } from './published-gate';
import { DownloadPublishedFileService } from './download-published-file.service';
import type { PublishedFile } from './download-published-file.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const READER: Caller = { userId: 'app-1', tenantId: T1, role: 'A5' };
const NOW = new Date('2026-12-24T10:00:00Z');
const P = { document_id: DOC };
const PDF = Buffer.from('%PDF-1.7\n%secret-body-text\n');
const code = async (p: Promise<unknown>): Promise<string> => { try { await p; return 'none'; } catch (e) { return (e as Error).message; } };

function setup() {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const state = {
    publication: { status: 'published', version: 2, revision: 5, publishedAt: new Date('2026-12-20T08:00:00Z') } as Partial<PublicationRow> | undefined,
    schedule: undefined as Partial<ScheduleRow> | undefined,
    file: { status: 'approved', version: 2, revision: 5, name: 'bye-laws.pdf', contentType: 'application/pdf', read: async () => PDF } as PublishedFile | undefined,
    allowed: true, download: true, reads: 0,
  };
  const gate = new PublishedGate(
    { find: async (t: string, id: string) => (t === T1 && id === DOC ? (state.publication as PublicationRow | undefined) : undefined), save: async () => undefined },
    { find: async () => state.schedule as ScheduleRow | undefined } as never,
    { mayOpen: async () => state.allowed }, audit, () => NOW);
  const svc = new DownloadPublishedFileService(gate,
    { find: async (t: string, id: string) => { state.reads += 1; return t === T1 && id === DOC ? state.file : undefined; } },
    { of: async () => ({ download: state.download, print: true, copy: true }) }, audit, () => NOW);
  return { svc, state, written };
}

describe('DownloadPublishedFileService (US-PUB01-004)', () => {
  it('gives the original file when the document is published and download is allowed, and records it (AC-PUB-15, AC-PUB-17)', async () => {
    const { svc, written } = setup();
    const f = await svc.downloadFile(READER, P, {});
    expect(f).toMatchObject({ documentId: DOC, name: 'bye-laws.pdf', contentType: 'application/pdf' });
    expect(f.bytes.equals(PDF)).toBe(true);
    expect(written).toEqual([{ actorId: 'app-1', action: 'publication.downloaded', tenantId: T1, result: 'success', targetId: DOC, detail: { version: 2, revision: 5, bytes: PDF.length, at: NOW.toISOString() } }]);
    expect(JSON.stringify(written)).not.toContain('secret-body-text');
    expect(JSON.stringify(written)).not.toContain('bye-laws');
  });
  it('refuses a blocked download with DOWNLOAD_BLOCKED, records the refusal and never reads the file (AC-PUB-16)', async () => {
    const { svc, state, written } = setup(); state.download = false;
    expect(await code(svc.downloadFile(READER, P, {}))).toBe('DOWNLOAD_BLOCKED');
    expect(state.reads).toBe(0);
    expect(written).toEqual([expect.objectContaining({ action: 'publication.download_refused', result: 'refused', detail: { code: 'DOWNLOAD_BLOCKED' } })]);
  });
  it('does not give the file of a document that is not published now, has expired, or is no longer the approved version (AC-PUB-18)', async () => {
    const a = setup(); a.state.publication = undefined; expect(await code(a.svc.downloadFile(READER, P, {}))).toBe('NOT_FOUND');
    const b = setup(); b.state.publication = { ...b.state.publication, status: 'unpublished' }; expect(await code(b.svc.downloadFile(READER, P, {}))).toBe('NOT_FOUND');
    const c = setup(); c.state.schedule = { expireAt: NOW }; expect(await code(c.svc.downloadFile(READER, P, {}))).toBe('NOT_FOUND');
    for (const change of [{ status: 'open' }, { revision: 6 }, { version: 3 }]) { const d = setup(); d.state.file = { ...(d.state.file as PublishedFile), ...change }; expect(await code(d.svc.downloadFile(READER, P, {}))).toBe('NOT_FOUND'); expect(d.written).toEqual([]); }
  });
  it('refuses a reader outside the audience before anything else and records counts only', async () => {
    const { svc, state, written } = setup(); state.allowed = false;
    expect(await code(svc.downloadFile(READER, P, { reader_roles: 'Visitor' }))).toBe('FORBIDDEN');
    expect(state.reads).toBe(0);
    expect(written).toEqual([expect.objectContaining({ action: 'publication.download_refused', detail: { code: 'FORBIDDEN', roles: 1, groups: 0 } })]);
    expect(JSON.stringify(written)).not.toContain('Visitor');
  });
  it('reads the block, the audience and the publication again for every request', async () => {
    const { svc, state } = setup();
    expect(await code(svc.downloadFile(READER, P, {}))).toBe('none');
    state.download = false; expect(await code(svc.downloadFile(READER, P, {}))).toBe('DOWNLOAD_BLOCKED');
    state.download = true; expect(await code(svc.downloadFile(READER, P, {}))).toBe('none');
    state.publication = { ...state.publication, status: 'expired' }; expect(await code(svc.downloadFile(READER, P, {}))).toBe('NOT_FOUND');
  });
  it('stops at the wall of the tenant, at a bad identifier and at a bad reader query', async () => {
    const { svc } = setup();
    expect(await code(svc.downloadFile({ ...READER, tenantId: T2 }, P, {}))).toBe('NOT_FOUND');
    expect(await code(svc.downloadFile(READER, { document_id: '../x' }, {}))).toBe('NOT_FOUND');
    expect(await code(svc.downloadFile(READER, P, { tenant_id: T2 }))).toBe('VALIDATION_FAILED');
    expect(await code(svc.downloadFile({ userId: 'admin', tenantId: '', role: 'A3' }, P, {}))).toBe('FORBIDDEN');
  });
  it('does not record a download when the file cannot be read', async () => {
    const { svc, state, written } = setup(); state.file = { ...(state.file as PublishedFile), read: async () => { throw new Error('INTERNAL'); } };
    expect(await code(svc.downloadFile(READER, P, {}))).toBe('INTERNAL');
    expect(written).toEqual([]);
  });
});
