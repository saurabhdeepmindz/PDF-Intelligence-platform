/**
 * @file    schedule-request.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the body of a schedule.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/schedule-request.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-008
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-13
 * @subtask  ST-PUB01-008-BE-05
 */


import { scheduleRequest } from './schedule-request';

describe('scheduleRequest (US-PUB01-008)', () => {
  it('accepts a publish time, an expiry time, both, or none to cancel (AC-PUB-31, AC-PUB-32, AC-PUB-35)', () => {
    expect(scheduleRequest({ publish_at: '2027-01-05T09:00' })).toEqual({ publishAt: '2027-01-05T09:00', expireAt: null });
    expect(scheduleRequest({ expire_at: '2027-03-31T23:59' })).toEqual({ publishAt: null, expireAt: '2027-03-31T23:59' });
    expect(scheduleRequest({ publish_at: '2027-01-05T09:00', expire_at: '2027-02-01T00:00' })).toEqual({ publishAt: '2027-01-05T09:00', expireAt: '2027-02-01T00:00' });
    expect(scheduleRequest({})).toEqual({ publishAt: null, expireAt: null });
    expect(scheduleRequest({ publish_at: null, expire_at: null })).toEqual({ publishAt: null, expireAt: null });
  });
  it('refuses times that are not a real local date and time, and fields outside the contract (AC-SEC-PUB-02)', () => {
    for (const bad of ['2027-02-30T09:00', '2027-01-05', '2027-01-05T09:00Z', '2027-01-05T09:00:00', '05/01/2027 09:00', 20270105, true, ['2027-01-05T09:00']]) {
      expect(scheduleRequest({ publish_at: bad })).toEqual([expect.objectContaining({ field: 'publish_at' })]);
      expect(scheduleRequest({ expire_at: bad })).toEqual([expect.objectContaining({ field: 'expire_at' })]);
    }
    expect(scheduleRequest({ publish_at: '2027-01-05T09:00', status: 'published' })).toEqual([expect.objectContaining({ field: 'status' })]);
    for (const bad of [undefined, null, [], 'text', 3]) expect(scheduleRequest(bad)).toEqual([expect.objectContaining({ field: 'body' })]);
  });
});
