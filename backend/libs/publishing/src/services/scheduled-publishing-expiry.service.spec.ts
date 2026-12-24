/**
 * @file    scheduled-publishing-expiry.service.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the schedule: the tenant time zone, future times only, change and cancel, running what is due, and expiry that keeps the document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/scheduled-publishing-expiry.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-008
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-13
 * @subtask  ST-PUB01-008-BE-05
 */


import type { Caller } from '@pdf/tenancy';
import { InMemorySchedule } from '../testing/in-memory-schedule';
import { ScheduledPublishingExpiryService } from './scheduled-publishing-expiry.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const TA: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const OTHER: Caller = { userId: 'user-b', tenantId: T2, role: 'A4' };
const code = async (p: Promise<unknown>): Promise<string> => { try { await p; return 'none'; } catch (e) { return (e as Error).message; } };
const fields = async (p: Promise<unknown>): Promise<string[]> => { try { await p; return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };
const NOW = new Date('2026-12-24T10:00:00Z');

function setup(status = 'approved', zone = 'Asia/Kolkata') {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const state = { documentId: DOC, version: 1, revision: 2, status };
  const source = { find: async (t: string, id: string) => (t === T1 && id === DOC ? state : undefined) };
  const mem = new InMemorySchedule();
  const clock = { now: NOW };
  const svc = new ScheduledPublishingExpiryService(source, mem, { of: async () => zone }, audit, () => clock.now);
  return { svc, mem, written, state, clock };
}
const P = { review_id: DOC };

describe('ScheduledPublishingExpiryService (US-PUB01-008)', () => {
  it('schedules a publication in the time zone of the tenant and answers the local and the exact time (AC-PUB-31, AC-PUB-33)', async () => {
    const { svc, written } = setup();
    const a = await svc.setSchedule(TA, P, { publish_at: '2026-12-31T09:30', expire_at: '2027-03-31T23:59' });
    expect(a).toMatchObject({ documentId: DOC, timeZone: 'Asia/Kolkata', publishAt: '2026-12-31T09:30', expireAt: '2027-03-31T23:59', setBy: 'user-a', changed: true, status: 'unpublished' });
    expect(a.publishAtUtc).toEqual(new Date('2026-12-31T04:00:00Z'));
    expect(a.expireAtUtc).toEqual(new Date('2027-03-31T18:29:00Z'));
    expect(written).toEqual([expect.objectContaining({ action: 'publication.scheduled', detail: { publish: true, expire: true, had_publish: false, had_expire: false } })]);
  });
  it('uses another time zone when the tenant has set one (AC-PUB-33)', async () => {
    const { svc } = setup('approved', 'America/New_York');
    expect((await svc.setSchedule(TA, P, { publish_at: '2027-07-01T09:00' })).publishAtUtc).toEqual(new Date('2027-07-01T13:00:00Z'));
  });
  it('refuses times in the past, too far ahead, an expiry before the publication and a time that does not exist (AC-PUB-31, AC-PUB-32)', async () => {
    const { svc, mem } = setup();
    expect(await fields(svc.setSchedule(TA, P, { publish_at: '2026-12-24T15:30' }))).toEqual(['publish_at']);
    expect(await fields(svc.setSchedule(TA, P, { expire_at: '2026-12-01T09:00' }))).toEqual(['expire_at']);
    expect(await fields(svc.setSchedule(TA, P, { publish_at: '2040-01-01T09:00' }))).toEqual(['publish_at']);
    expect(await fields(svc.setSchedule(TA, P, { publish_at: '2027-01-10T09:00', expire_at: '2027-01-10T09:00' }))).toEqual(['expire_at']);
    expect(await fields(svc.setSchedule(TA, P, { publish_at: '2027-01-10T09:00', expire_at: '2027-01-09T09:00' }))).toEqual(['expire_at']);
    const london = setup('approved', 'Europe/London');
    expect(await fields(london.svc.setSchedule(TA, P, { publish_at: '2027-03-28T01:30' }))).toEqual(['publish_at']);
    expect(mem.store.size).toBe(0);
  });
  it('schedules only an approved review, but a cancel is always allowed (AC-PUB-31)', async () => {
    const { svc, state, mem } = setup();
    await svc.setSchedule(TA, P, { publish_at: '2027-01-10T09:00' });
    state.status = 'returned';
    expect(await code(svc.setSchedule(TA, P, { publish_at: '2027-01-11T09:00' }))).toBe('NOT_APPROVED');
    expect((await svc.setSchedule(TA, P, {})).changed).toBe(true);
    expect(mem.store.get(DOC)).toMatchObject({ publishAt: null, expireAt: null });
  });
  it('changes and cancels a schedule before it runs, and a repeat changes nothing (AC-PUB-35)', async () => {
    const { svc, written } = setup();
    await svc.setSchedule(TA, P, { publish_at: '2027-01-10T09:00' });
    expect((await svc.setSchedule(TA, P, { publish_at: '2027-01-10T09:00' })).changed).toBe(false);
    const moved = await svc.setSchedule(TA, P, { publish_at: '2027-01-12T09:00', expire_at: '2027-02-12T09:00' });
    expect(moved).toMatchObject({ publishAt: '2027-01-12T09:00', changed: true });
    const cancelled = await svc.setSchedule(TA, P, {});
    expect(cancelled).toMatchObject({ publishAt: null, expireAt: null, changed: true });
    expect((await svc.setSchedule(TA, P, {})).changed).toBe(false);
    expect(written.map((w) => w.action)).toEqual(['publication.scheduled', 'publication.scheduled', 'publication.schedule_cancelled']);
  });
  it('cancelling a schedule that never existed writes nothing', async () => {
    const { svc, mem, written } = setup();
    expect((await svc.setSchedule(TA, P, {})).changed).toBe(false);
    expect(mem.store.size).toBe(0);
    expect(written).toEqual([]);
  });
  it('publishes at the time and expires later, and an expired document stays stored (AC-PUB-31, AC-PUB-32, AC-PUB-34)', async () => {
    const { svc, mem, written, clock } = setup();
    await svc.setSchedule(TA, P, { publish_at: '2026-12-31T09:30', expire_at: '2027-03-31T23:59' });
    clock.now = new Date('2026-12-31T03:59:00Z');
    expect(await svc.runDue(clock.now)).toEqual({ published: 0, expired: 0, skipped: 0 });
    clock.now = new Date('2026-12-31T04:00:00Z');
    expect(await svc.runDue(clock.now)).toEqual({ published: 1, expired: 0, skipped: 0 });
    expect(mem.store.get(DOC)).toMatchObject({ status: 'published', version: 1, revision: 2, publishAt: null, publishedBy: 'user-a' });
    expect(mem.store.get(DOC)!.expireAt).toEqual(new Date('2027-03-31T18:29:00Z'));
    expect(await svc.runDue(clock.now)).toEqual({ published: 0, expired: 0, skipped: 0 });
    clock.now = new Date('2027-03-31T18:29:00Z');
    expect(await svc.runDue(clock.now)).toEqual({ published: 0, expired: 1, skipped: 0 });
    expect(mem.store.get(DOC)).toMatchObject({ status: 'expired', expireAt: null, version: 1 });
    expect(mem.store.get(DOC)!.expiredAt).toEqual(clock.now);
    expect(written.map((w) => w.action)).toEqual(['publication.scheduled', 'publication.published', 'publication.expired']);
    expect(written[1]).toMatchObject({ actorId: 'user-a', detail: { version: 1, revision: 2, replaced: false, scheduled: true } });
  });
  it('a job that runs late and finds both times past publishes nothing and only clears the schedule', async () => {
    const { svc, mem } = setup();
    await svc.setSchedule(TA, P, { publish_at: '2026-12-31T09:30', expire_at: '2027-01-31T09:30' });
    expect(await svc.runDue(new Date('2027-02-15T00:00:00Z'))).toEqual({ published: 0, expired: 0, skipped: 1 });
    expect(mem.store.get(DOC)).toMatchObject({ status: 'unpublished', publishAt: null, expireAt: null });
  });
  it('a document that is no longer approved is not published and the failure is recorded without text (AC-PUB-31)', async () => {
    const { svc, mem, written, state } = setup();
    await svc.setSchedule(TA, P, { publish_at: '2026-12-31T09:30' });
    state.status = 'returned';
    expect(await svc.runDue(new Date('2026-12-31T05:00:00Z'))).toEqual({ published: 0, expired: 0, skipped: 1 });
    expect(mem.store.get(DOC)).toMatchObject({ status: 'unpublished', publishAt: null });
    expect(written.at(-1)).toMatchObject({ action: 'publication.schedule_failed', result: 'refused', detail: { code: 'NOT_APPROVED' } });
  });
  it('an expiry of a document that was taken off meanwhile changes nothing but the schedule', async () => {
    const { svc, mem, written } = setup();
    await svc.setSchedule(TA, P, { expire_at: '2027-01-10T09:00' });
    expect(await svc.runDue(new Date('2027-01-10T04:00:00Z'))).toEqual({ published: 0, expired: 0, skipped: 1 });
    expect(mem.store.get(DOC)).toMatchObject({ status: 'unpublished', expireAt: null });
    expect(written.map((w) => w.action)).toEqual(['publication.scheduled']);
  });
  it('walls between tenants, roles and bodies (AC-SEC-PUB-01, AC-SEC-PUB-02)', async () => {
    const { svc, mem } = setup();
    expect(await code(svc.setSchedule(OTHER, P, {}))).toBe('NOT_FOUND');
    expect(await code(svc.setSchedule(TA, { review_id: 'x' }, {}))).toBe('NOT_FOUND');
    expect(await code(svc.setSchedule({ ...TA, role: 'A3' }, P, {}))).toBe('FORBIDDEN');
    expect(await code(svc.setSchedule(TA, P, { publish_at: 'tomorrow' }))).toBe('VALIDATION_FAILED');
    expect(await code(svc.setSchedule(TA, P, { tenant_id: T2 }))).toBe('VALIDATION_FAILED');
    expect(mem.store.size).toBe(0);
  });
});
