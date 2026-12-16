/**
 * @file    version-rules.spec.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Tests of the version rules. In plain words: the current version has no notice, an old one tells its end date, the change log is newest first, and a bad page cursor is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-009
 * @ac       AC-DEV-25, AC-DEV-26, AC-SEC-PADM-21-01, AC-SEC-PADM-21-02, AC-SEC-PADM-21-03
 * @contract API-DEV-01
 * @subtask  ST-DEV01-009-BE-02
 */


import { API_VERSIONS, noticeOf, pageOf, viewOf } from './version-rules';
import type { ApiVersion } from './version-rules';

const NOW = new Date('2026-12-16T10:00:00Z');
const old = (o: Partial<ApiVersion>): ApiVersion => ({ version: 'v0', status: 'deprecated', releasedOn: '2025-01-01', changes: [], ...o });

describe('noticeOf', () => {
  it('has none for the current version', () => expect(noticeOf(API_VERSIONS[0], NOW)).toBeNull());
  it('names the end date and the days left for a deprecated version', () => {
    expect(noticeOf(old({ endsOn: '2027-01-15' }), NOW)).toBe('Version v0 ends on 2027-01-15 (30 days left); use the current version.');
  });
  it('says it ended when the date has passed, and when the version is retired', () => {
    expect(noticeOf(old({ endsOn: '2026-12-01' }), NOW)).toContain('ended on 2026-12-01');
    expect(noticeOf(old({ status: 'retired' }), NOW)).toContain('has ended');
    expect(noticeOf(old({}), NOW)).toContain('is deprecated');
  });
});

describe('viewOf', () => {
  it('lists the change log newest first', () => {
    const v = viewOf(old({ changes: [{ on: '2025-01-01', summary: 'a' }, { on: '2026-01-01', summary: 'b' }] }), NOW);
    expect(v.changes.map((c) => c.summary)).toEqual(['b', 'a']);
  });
});

describe('pageOf', () => {
  const all = [1, 2, 3, 4, 5];
  it('pages without repeating', () => {
    const a = pageOf(all, 2, undefined);
    const b = pageOf(all, 2, a.nextCursor);
    const c = pageOf(all, 2, b.nextCursor);
    expect([...a.items, ...b.items, ...c.items]).toEqual(all);
    expect(c.nextCursor).toBeUndefined();
  });
  it('refuses a cursor it did not make', () => {
    expect(() => pageOf(all, 2, Buffer.from('x').toString('base64url'))).toThrow('CURSOR_INVALID');
  });
});
