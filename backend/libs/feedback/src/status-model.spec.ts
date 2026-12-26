/**
 * @file    status-model.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of the rules of statuses: the starting list, the list a tenant sets and a change of status.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/status-model.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-006
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-05, API-FBK-12, API-FBK-13
 * @subtask  ST-FBK01-006-BE-05
 */


import { DEFAULT_STATUSES, MAX_NOTE, MAX_STATUSES, statusChange, statusSetRequest } from './status-model';

const fields = (r: unknown): string[] => (Array.isArray(r) ? r.map((p: { field: string }) => p.field) : []);

describe('the starting statuses (AC-FBK-19)', () => {
  it('are Pending, Reviewed and Resolved in that order and only the last one closes', () => {
    expect(DEFAULT_STATUSES.map((s) => s.key)).toEqual(['pending', 'reviewed', 'resolved']);
    expect(DEFAULT_STATUSES.map((s) => s.closed)).toEqual([false, false, true]);
  });
});

describe('statusSetRequest (AC-FBK-20)', () => {
  it('takes an ordered list and trims the labels', () => {
    expect(statusSetRequest({ statuses: [{ key: 'new', label: ' New ' }, { key: 'done', label: 'Done', closed: true }] })).toEqual({ statuses: [{ key: 'new', label: 'New', closed: false }, { key: 'done', label: 'Done', closed: true }] });
  });
  it('refuses an empty list, too long a list, a list that is not a list and other fields', () => {
    expect(fields(statusSetRequest({ statuses: [] }))).toEqual(['statuses']);
    expect(fields(statusSetRequest({ statuses: Array.from({ length: MAX_STATUSES + 1 }, (_, i) => ({ key: `s${i}x`, label: 'S' })) }))).toEqual(['statuses']);
    expect(fields(statusSetRequest({ statuses: 'x' }))).toEqual(['statuses']);
    expect(fields(statusSetRequest({ statuses: [{ key: 'ok', label: 'Ok' }], tenant_id: 'x' }))).toEqual(['tenant_id']);
    for (const bad of [null, 'x', [], 4]) expect(fields(statusSetRequest(bad))).toEqual(['(body)']);
  });
  it('refuses a bad key, a used-twice key, a bad label, a bad closed flag and a bad entry, naming each place', () => {
    expect(fields(statusSetRequest({ statuses: [{ key: 'Bad', label: 'x' }, { key: 'a1', label: '' }, { key: 'a1', label: 'x' }, { key: 'b1', label: 'x'.repeat(81) }, { key: 'c1', label: 'a\u0000' }, { key: 'd1', label: 'x', closed: 'yes' }, 'x', { key: 'e1', label: 'x', extra: 1 }] })))
      .toEqual(['statuses[0].key', 'statuses[1].label', 'statuses[2].key', 'statuses[3].label', 'statuses[4].label', 'statuses[5].closed', 'statuses[6]', 'statuses[7].extra']);
  });
});

describe('statusChange (AC-FBK-19, AC-FBK-20)', () => {
  it('takes a status with or without a note', () => {
    expect(statusChange({ status: 'reviewed' })).toEqual({ status: 'reviewed', note: null });
    expect(statusChange({ status: 'resolved', note: '  Fixed in v2  ' })).toEqual({ status: 'resolved', note: 'Fixed in v2' });
    expect(statusChange({ status: 'resolved', note: '   ' })).toEqual({ status: 'resolved', note: null });
  });
  it('refuses a missing or bad status, a long or bad note, other fields and a body that is not an object', () => {
    expect(fields(statusChange({}))).toEqual(['status']);
    expect(fields(statusChange({ status: 'Bad Key' }))).toEqual(['status']);
    expect(fields(statusChange({ status: 'ok', note: 'x'.repeat(MAX_NOTE + 1) }))).toEqual(['note']);
    expect(fields(statusChange({ status: 'ok', note: 5 }))).toEqual(['note']);
    expect(fields(statusChange({ status: 'ok', note: 'a\u0000' }))).toEqual(['note']);
    expect(fields(statusChange({ status: 'ok', author_id: 'u' }))).toEqual(['author_id']);
    for (const bad of [null, 'x', []]) expect(fields(statusChange(bad))).toEqual(['(body)']);
  });
});
