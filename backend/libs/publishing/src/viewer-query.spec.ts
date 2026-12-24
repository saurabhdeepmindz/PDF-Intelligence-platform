/**
 * @file    viewer-query.spec.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Tests of the reader of a request. In plain words: these tests prove which names are accepted, that nothing else may be sent and that a bad name is refused with the field named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/viewer-query.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-003
 * @ac       AC-PUB-10, AC-PUB-11, AC-PUB-12, AC-PUB-13, AC-PUB-14, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-14
 * @subtask  ST-PUB01-003-BE-01
 */


import { viewerQuery } from './viewer-query';

const fields = (q: unknown): string[] => { const r = viewerQuery(q); return Array.isArray(r) ? r.map((p) => p.field) : []; };

describe('viewerQuery (US-PUB01-003)', () => {
  it('reads no query, an empty query and empty lists as a reader with no role and no group', () => {
    for (const q of [undefined, null, {}, { reader_roles: '', reader_groups: '' }]) expect(viewerQuery(q)).toEqual({ roles: [], groups: [] });
  });
  it('reads names joined by commas, trims them and drops repeats', () => {
    expect(viewerQuery({ reader_roles: 'Doctor, Nurse,Doctor', reader_groups: 'Ward 7/North' })).toEqual({ roles: ['Doctor', 'Nurse'], groups: ['Ward 7/North'] });
  });
  it('refuses a key that is not part of the request', () => {
    expect(fields({ reader_roles: 'A', tenant_id: 'x', role: 'A1' })).toEqual(['tenant_id', 'role']);
  });
  it('refuses a value that is not text', () => {
    expect(fields({ reader_roles: ['A'] })).toEqual(['reader_roles']);
    expect(fields({ reader_groups: 5 })).toEqual(['reader_groups']);
  });
  it('refuses empty names, names with unsafe characters, too long names and too many names', () => {
    for (const bad of ['A,,B', ',', '<script>', "x'; DROP", 'a'.repeat(101), '-leading']) expect(fields({ reader_roles: bad })).toEqual(['reader_roles']);
    expect(fields({ reader_groups: Array.from({ length: 51 }, (_, i) => `g${i}`).join(',') })).toEqual(['reader_groups']);
    expect(fields({ reader_roles: '<b>', reader_groups: '%00' })).toEqual(['reader_roles', 'reader_groups']);
  });
  it('treats a query that is not an object as empty', () => {
    expect(viewerQuery('reader_roles=A')).toEqual({ roles: [], groups: [] });
    expect(viewerQuery(['x'])).toEqual({ roles: [], groups: [] });
  });
});
