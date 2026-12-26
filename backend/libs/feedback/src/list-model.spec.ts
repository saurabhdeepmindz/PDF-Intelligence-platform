/**
 * @file    list-model.spec.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * Tests of the rules of listing feedback: the filters, the dates, the page size, the cursor and who may read what.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/list-model.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-008
 * @ac       AC-FBK-27, AC-SEC-TADM-25-01, AC-SEC-TADM-25-02, AC-SEC-TADM-25-03, AC-SEC-TADM-25-04, AC-SEC-TADM-25-05, AC-SEC-TADM-25-06
 * @contract API-FBK-02, API-FBK-03
 * @subtask  ST-FBK01-008-BE-05
 */


import { DEFAULT_LIMIT, listQuery, mayRead, readCursor, writeCursor } from './list-model';

const DOC = '11111111-1111-4111-8111-111111111111';
const fields = (r: unknown): string[] => (Array.isArray(r) ? r.map((p: { field: string }) => p.field) : []);

describe('listQuery (AC-FBK-27)', () => {
  it('takes no filter, with the default page size', () => {
    expect(listQuery(undefined)).toEqual({ filter: {}, limit: DEFAULT_LIMIT });
    expect(listQuery({})).toEqual({ filter: {}, limit: DEFAULT_LIMIT });
  });
  it('takes the filters by document, section, status, type, user and date', () => {
    const q = listQuery({ document_id: DOC.toUpperCase(), section_id: 's1.2', status: 'pending', type: 'concern', user: 'u-1', from: '2026-12-01', to: '2026-12-02', limit: '10' }) as { filter: Record<string, unknown>; limit: number };
    expect(q.limit).toBe(10);
    expect(q.filter).toMatchObject({ documentId: DOC, sectionId: 's1.2', status: 'pending', type: 'concern', authorId: 'u-1' });
    expect(q.filter.from).toEqual(new Date('2026-12-01T00:00:00Z'));
    expect(q.filter.to).toEqual(new Date('2026-12-02T23:59:59.999Z'));
  });
  it('refuses a bad filter, a bad date, a bad limit, a field outside the contract', () => {
    expect(fields(listQuery({ document_id: 'x', status: 'Bad', type: '1', user: '<b>', section_id: '../x' }))).toEqual(['document_id', 'section_id', 'status', 'type', 'user']);
    expect(fields(listQuery({ from: 'yesterday', to: '2026-13-45' }))).toEqual(['from', 'to']);
    expect(fields(listQuery({ from: '2026-12-05', to: '2026-12-01' }))).toEqual(['to']);
    expect(fields(listQuery({ limit: '0' }))).toEqual(['limit']);
    expect(fields(listQuery({ limit: '101' }))).toEqual(['limit']);
    expect(fields(listQuery({ limit: 'ten' }))).toEqual(['limit']);
    expect(fields(listQuery({ tenant_id: 'x', sort: 'a' }))).toEqual(['tenant_id', 'sort']);
    expect(fields(listQuery('x'))).toEqual(['(query)']);
  });
  it('makes and reads a cursor and refuses one that was not made here', () => {
    const row = { id: DOC, createdAt: new Date('2026-12-26T10:00:00.000Z') };
    expect(readCursor(writeCursor(row))).toEqual({ at: row.createdAt, id: DOC });
    expect((listQuery({ cursor: writeCursor(row) }) as { cursor: unknown }).cursor).toEqual({ at: row.createdAt, id: DOC });
    for (const bad of ['abc', Buffer.from('{"at":"x","id":"y"}').toString('base64url'), Buffer.from('[]').toString('base64url')]) expect(() => readCursor(bad)).toThrow('CURSOR_INVALID');
    expect(fields(listQuery({ cursor: '../..' }))).toEqual(['cursor']);
  });
  it('lets the roles that manage feedback read all and any other reader only their own', () => {
    expect(mayRead('A4', 'u1', { authorId: 'u2' })).toBe(true);
    expect(mayRead('A5', 'u1', { authorId: 'u2' })).toBe(true);
    expect(mayRead('A6', 'u1', { authorId: 'u2' })).toBe(false);
    expect(mayRead('A6', 'u1', { authorId: 'u1' })).toBe(true);
  });
});
