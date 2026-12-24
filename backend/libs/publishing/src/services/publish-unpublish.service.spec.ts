/**
 * @file    publish-unpublish.service.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of publishing: only an approved review, one version at a time, who and when, repeats, and the walls between tenants.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/publish-unpublish.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-001-BE-05
 */


import type { Caller } from '@pdf/tenancy';
import { InMemoryPublications } from '../testing/in-memory-publications';
import { PublishUnpublishService } from './publish-unpublish.service';
import type { PublishableDocument } from './publishing-access';

const DOC = '11111111-1111-4111-8111-111111111111';
const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const TA: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const OTHER: Caller = { userId: 'user-b', tenantId: T2, role: 'A4' };
const code = async (p: Promise<unknown>): Promise<string> => { try { await p; return 'none'; } catch (e) { return (e as Error).message; } };

function setup(doc: Partial<PublishableDocument> = {}) {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const state: PublishableDocument = { documentId: DOC, version: 1, revision: 2, status: 'approved', ...doc };
  const source = { find: async (t: string, id: string) => (t === T1 && id === DOC ? state : undefined) };
  const mem = new InMemoryPublications();
  let tick = 0;
  const svc = new PublishUnpublishService(source, mem, audit, () => new Date(Date.UTC(2026, 11, 24, 10, 0, tick++)));
  return { svc, mem, written, state };
}
const P = { review_id: DOC };

describe('PublishUnpublishService (US-PUB01-001)', () => {
  it('publishes an approved review and records who and when (AC-PUB-01, AC-PUB-04)', async () => {
    const { svc, mem, written } = setup();
    const a = await svc.publishDocument(TA, P, { note: 'Spring release' });
    expect(a).toMatchObject({ documentId: DOC, status: 'published', version: 1, revision: 2, note: 'Spring release', publishedBy: 'user-a', changed: true });
    expect(a.publishedAt).toEqual(new Date('2026-12-24T10:00:00Z'));
    expect(mem.store.get(DOC)).toMatchObject({ tenantId: T1, status: 'published' });
    expect(written).toEqual([expect.objectContaining({ action: 'publication.published', result: 'success', detail: { version: 1, revision: 2, replaced: false, note_length: 14 } })]);
    expect(JSON.stringify(written)).not.toContain('Spring');
  });
  it('refuses a review that has not completed its approvals and writes nothing (AC-PUB-03)', async () => {
    for (const status of ['open', 'in_progress', 'returned']) {
      const { svc, mem, written } = setup({ status });
      expect(await code(svc.publishDocument(TA, P, {}))).toBe('NOT_APPROVED');
      expect(mem.store.size).toBe(0);
      expect(written).toEqual([expect.objectContaining({ action: 'publication.refused', result: 'refused', detail: { code: 'NOT_APPROVED' } })]);
    }
  });
  it('a repeat of the same publish changes nothing and writes no second entry (AC-PUB-05)', async () => {
    const { svc, written } = setup();
    const a = await svc.publishDocument(TA, P, {});
    const b = await svc.publishDocument(TA, P, { note: 'again' });
    expect(b).toMatchObject({ status: 'published', changed: false, publishedAt: a.publishedAt, note: null });
    expect(written).toHaveLength(1);
  });
  it('a newer version replaces the published one: only one is published at a time (AC-PUB-05)', async () => {
    const { svc, mem, written, state } = setup();
    await svc.publishDocument(TA, P, {});
    state.version = 2; state.revision = 5;
    const b = await svc.publishDocument(TA, P, {});
    expect(b).toMatchObject({ status: 'published', version: 2, revision: 5, changed: true });
    expect(mem.store.size).toBe(1);
    expect(written[1]).toMatchObject({ action: 'publication.published', detail: expect.objectContaining({ version: 2, replaced: true }) });
  });
  it('takes a document off publication, keeping who published it and who took it off (AC-PUB-02, AC-PUB-04)', async () => {
    const { svc, written } = setup();
    await svc.publishDocument(TA, P, {});
    const a = await svc.unpublishDocument({ ...TA, userId: 'user-c' }, P, { note: 'Wrong file' });
    expect(a).toMatchObject({ status: 'unpublished', publishedBy: 'user-a', unpublishedBy: 'user-c', version: 1, changed: true });
    expect(a.unpublishedAt).toEqual(new Date('2026-12-24T10:00:01Z'));
    expect(written[1]).toMatchObject({ action: 'publication.unpublished', detail: { version: 1, revision: 2, note_length: 10 } });
    const again = await svc.unpublishDocument(TA, P, {});
    expect(again).toMatchObject({ status: 'unpublished', changed: false });
    expect(written).toHaveLength(2);
  });
  it('unpublishing a document that was never published answers unpublished and writes nothing', async () => {
    const { svc, mem, written } = setup();
    expect(await svc.unpublishDocument(TA, P, undefined)).toMatchObject({ documentId: DOC, status: 'unpublished', version: null, changed: false });
    expect(mem.store.size).toBe(0);
    expect(written).toEqual([]);
  });
  it('can be published again after it was taken off, and the earlier unpublish stays on record', async () => {
    const { svc } = setup();
    await svc.publishDocument(TA, P, {});
    await svc.unpublishDocument(TA, P, {});
    const b = await svc.publishDocument(TA, P, {});
    expect(b).toMatchObject({ status: 'published', changed: true, unpublishedBy: 'user-a' });
  });
  it('gives the same answer for another tenant, an unknown document and a bad identifier (AC-SEC-PUB-01)', async () => {
    const { svc, mem } = setup();
    for (const who of [OTHER]) {
      expect(await code(svc.publishDocument(who, P, {}))).toBe('NOT_FOUND');
      expect(await code(svc.unpublishDocument(who, P, {}))).toBe('NOT_FOUND');
    }
    for (const id of ['44444444-4444-4444-8444-444444444444', 'not-an-id', '', undefined, 7]) expect(await code(svc.publishDocument(TA, { review_id: id }, {}))).toBe('NOT_FOUND');
    expect(await code(svc.publishDocument(TA, undefined, {}))).toBe('NOT_FOUND');
    expect(mem.store.size).toBe(0);
  });
  it('refuses a role that does not work on content and a body outside the contract (AC-SEC-PUB-01, AC-SEC-PUB-02)', async () => {
    const { svc, mem, written } = setup();
    expect(await code(svc.publishDocument({ ...TA, role: 'A3' }, P, {}))).toBe('FORBIDDEN');
    expect(await code(svc.publishDocument(TA, P, { status: 'published' }))).toBe('VALIDATION_FAILED');
    expect(await code(svc.unpublishDocument(TA, P, { note: 5 }))).toBe('VALIDATION_FAILED');
    expect(mem.store.size).toBe(0);
    expect(written.map((w) => (w.detail as Record<string, unknown>).code)).toEqual(['VALIDATION_FAILED', 'VALIDATION_FAILED']);
  });
  it('another tenant cannot read or change the publication of the first (AC-SEC-PUB-01)', async () => {
    const { svc, mem } = setup();
    await svc.publishDocument(TA, P, {});
    expect(await mem.find(T2, DOC)).toBeUndefined();
    expect(await code(svc.unpublishDocument(OTHER, P, {}))).toBe('NOT_FOUND');
    expect(mem.store.get(DOC)?.status).toBe('published');
  });

  it('when another publisher wins the race, a call that wanted the same result is answered as a repeat and a different one is told to read again (AC-PUB-05)', async () => {
    const { svc, mem, written, state } = setup();
    const real = mem.save.bind(mem);
    let rival: (() => Promise<void>) | undefined;
    mem.save = async (c, had) => { if (rival) { const r = rival; rival = undefined; await r(); } return real(c, had); };
    rival = async () => { await real({ tenantId: T1, documentId: DOC, status: 'published', version: 1, revision: 2, note: null, publishedBy: 'rival', publishedAt: new Date(), unpublishedBy: null, unpublishedAt: null }, undefined); };
    expect(await svc.publishDocument(TA, P, {})).toMatchObject({ status: 'published', publishedBy: 'rival', changed: false });
    expect(written).toEqual([]);
    state.version = 2; state.revision = 6;
    rival = async () => { await real({ tenantId: T1, documentId: DOC, status: 'published', version: 3, revision: 9, note: null, publishedBy: 'rival', publishedAt: new Date(), unpublishedBy: null, unpublishedAt: null }, mem.store.get(DOC)); };
    expect(await code(svc.publishDocument(TA, P, {}))).toBe('PUBLICATION_CHANGED');
    expect(mem.store.get(DOC)).toMatchObject({ version: 3 });
  });
});
