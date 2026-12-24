/**
 * @file    zoned-time.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of dates and times in a time zone.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/zoned-time.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-008
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-13
 * @subtask  ST-PUB01-008-BE-05
 */


import { isLocalDateTime, localToUtc, utcToLocal } from './zoned-time';

describe('zoned time (US-PUB01-008)', () => {
  it('turns a local time into the exact moment and back, in a zone without summer time (AC-PUB-33)', () => {
    expect(localToUtc('2026-12-31T09:30', 'Asia/Kolkata')).toEqual(new Date('2026-12-31T04:00:00Z'));
    expect(utcToLocal(new Date('2026-12-31T04:00:00Z'), 'Asia/Kolkata')).toBe('2026-12-31T09:30');
    expect(localToUtc('2026-12-31T09:30', 'UTC')).toEqual(new Date('2026-12-31T09:30:00Z'));
  });
  it('follows the summer time of a zone', () => {
    expect(localToUtc('2026-07-01T12:00', 'Europe/London')).toEqual(new Date('2026-07-01T11:00:00Z'));
    expect(localToUtc('2026-12-01T12:00', 'Europe/London')).toEqual(new Date('2026-12-01T12:00:00Z'));
    expect(localToUtc('2026-07-01T12:00', 'America/New_York')).toEqual(new Date('2026-07-01T16:00:00Z'));
  });
  it('refuses a time the clocks skip and takes the first of a time that happens twice', () => {
    expect(localToUtc('2026-03-29T01:30', 'Europe/London')).toBeNull();
    expect(localToUtc('2026-10-25T01:30', 'Europe/London')).toEqual(new Date('2026-10-25T00:30:00Z'));
  });
  it('knows a real calendar time from a wrong one', () => {
    expect(isLocalDateTime('2026-02-28T23:59')).toBe(true);
    for (const bad of ['2026-02-30T10:00', '2026-13-01T10:00', '2026-01-01T24:00', '2026-01-01T10:60', '2026-01-01 10:00', '2026-01-01T10:00:00', '2026-01-01T10:00Z', '', 'tomorrow']) expect(isLocalDateTime(bad)).toBe(false);
    expect(localToUtc('2026-02-30T10:00', 'UTC')).toBeNull();
  });
});
