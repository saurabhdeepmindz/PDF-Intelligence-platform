/**
 * @file    document-catalogue.service.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of the document catalogue. In plain words: the list is filtered, searched, sorted and read in pages without repeats, the cursor is checked, one entry shows its history, and another tenant's documents, the platform administrator and a closed tenant are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-004
 * @ac       AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-06, API-DOC-07
 * @subtask  ST-DOC01-004-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { decodeCursor, encodeCursor } from '../catalogue-rules';
import { InMemoryCatalogue } from '../testing/in-memory-catalogue';
import { InMemoryDocuments } from '../testing/in-memory-documents';
import { DocumentCatalogueService } from './document-catalogue.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'tb-1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const ID = (n: number) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`;
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));

async function build(status = 'active') {
  const docs = new InMemoryDocuments();
  const written: Record<string, unknown>[] = [];
  const service = new DocumentCatalogueService(new InMemoryCatalogue(docs), docs, docs, { statusOf: async () => status }, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } });
  const make = async (tenantId: string, n: number, over: Record<string, unknown> = {}) => {
    const d = await docs.save({ id: ID(n), tenantId, title: `Doc ${String(n).padStart(2, '0')}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 1000 + n, contentHash: String(n).repeat(64).slice(0, 64), storageKey: `k${n}`, createdBy: 'u', pageCount: 9, ...over } as never);
    const row = docs.rows.find((x) => x.id === d.id); if (row) { row.createdAt = new Date(2026, 11, n); row.status = (over.status as typeof row.status) ?? 'Completed'; }
    return d;
  };
  return { docs, written, service, make };
}
const titles = (r: { items: { document: { title: string } }[] }) => r.items.map((i) => i.document.title);

describe('listDocuments (API-DOC-06)', () => {
  it('lists the documents of the tenant newest first, only its own and not the removed ones', async () => {
    const s = await build();
    for (let n = 1; n <= 4; n++) await s.make(T1, n);
    await s.make(T2, 9);
    await s.docs.remove(T1, ID(2));
    expect(titles(await s.service.listDocuments(TA, {}))).toEqual(['Doc 04', 'Doc 03', 'Doc 01']);
    expect(titles(await s.service.listDocuments(OTHER, {}))).toEqual(['Doc 09']);
  });
  it('reads pages without repeating or skipping a row, for every sort', async () => {
    const s = await build();
    for (let n = 1; n <= 7; n++) await s.make(T1, n, { title: `T${(n * 5) % 7}`, sizeBytes: 100 * ((n * 3) % 5) });
    for (const sort of ['-created_at', 'created_at', 'title', '-title', 'size_bytes', '-size_bytes']) {
      const seen: string[] = [];
      let cursor: string | undefined;
      for (let guard = 0; guard < 10; guard++) {
        const page = await s.service.listDocuments(TA, { limit: 3, sort, ...(cursor ? { cursor } : {}) });
        seen.push(...page.items.map((i) => i.document.id));
        if (!page.nextCursor) break;
        cursor = page.nextCursor;
      }
      expect(seen).toHaveLength(7);
      expect(new Set(seen).size).toBe(7);
    }
    expect(titles(await s.service.listDocuments(TA, { sort: 'title', limit: 2 }))).toEqual(['T0', 'T1']);
    expect(titles(await s.service.listDocuments(TA, { sort: '-title', limit: 2 }))).toEqual(['T6', 'T5']);
  });
  it('filters by status and tag and searches the title, file name, description, reference and owner', async () => {
    const s = await build();
    await s.make(T1, 1, { tags: ['invoice'], status: 'Failed' }); await s.make(T1, 2, { tags: ['invoice', 'q4'] }); await s.make(T1, 3, { description: 'Annual Report', externalRef: 'REF-77' }); await s.make(T1, 4, { owner: 'finance team' });
    expect(titles(await s.service.listDocuments(TA, { status: 'Failed' }))).toEqual(['Doc 01']);
    expect(titles(await s.service.listDocuments(TA, { tag: 'invoice' }))).toEqual(['Doc 02', 'Doc 01']);
    expect(titles(await s.service.listDocuments(TA, { tag: 'invoice', status: 'Completed' }))).toEqual(['Doc 02']);
    expect(titles(await s.service.listDocuments(TA, { q: 'annual report' }))).toEqual(['Doc 03']);
    expect(titles(await s.service.listDocuments(TA, { q: 'ref-77' }))).toEqual(['Doc 03']);
    expect(titles(await s.service.listDocuments(TA, { q: 'FINANCE' }))).toEqual(['Doc 04']);
    expect(titles(await s.service.listDocuments(TA, { q: 'd1.pdf' }))).toEqual(['Doc 01']);
    expect(titles(await s.service.listDocuments(TA, { q: 'nothing like this' }))).toEqual([]);
    expect(titles(await s.service.listDocuments(OTHER, { tag: 'invoice' }))).toEqual([]);
  });
  it('names every wrong query field and a cursor that is damaged, invented or made for another sort', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2);
    expect(await fieldsOf(s.service.listDocuments(TA, { limit: 0 }))).toEqual(['limit']);
    expect(await fieldsOf(s.service.listDocuments(TA, { limit: 101 }))).toEqual(['limit']);
    expect(await fieldsOf(s.service.listDocuments(TA, { status: 'Done' }))).toEqual(['status']);
    expect(await fieldsOf(s.service.listDocuments(TA, { sort: 'owner' }))).toEqual(['sort']);
    expect(await fieldsOf(s.service.listDocuments(TA, { q: '' }))).toEqual(['q']);
    expect(await fieldsOf(s.service.listDocuments(TA, { extra: 'x' }))).toEqual(['extra']);
    const page = await s.service.listDocuments(TA, { limit: 1 });
    expect(await fieldsOf(s.service.listDocuments(TA, { cursor: 'garbage' }))).toEqual(['cursor']);
    expect(await fieldsOf(s.service.listDocuments(TA, { cursor: page.nextCursor, sort: 'title' }))).toEqual(['cursor']);
    expect(await fieldsOf(s.service.listDocuments(TA, { cursor: Buffer.from('{"s":"-created_at","v":"x","id":"1"}').toString('base64url') }))).toEqual(['cursor']);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', detail: { code: 'VALIDATION_FAILED', operation: 'catalogue' } });
  });
  it('refuses the platform administrator and a closed tenant', async () => {
    const s = await build();
    expect(await code(s.service.listDocuments(ADMIN, {}))).toBe('FORBIDDEN');
    expect(await code((await build('removed')).service.listDocuments(TA, {}))).toBe('TRANSITION_REFUSED');
  });
});

describe('cursor', () => {
  it('is tied to its sort and its value', () => {
    const id = ID(1);
    expect(decodeCursor(encodeCursor('title', 'Abc', id), 'title')).toEqual({ v: 'Abc', id });
    expect(decodeCursor(encodeCursor('size_bytes', 5, id), 'size_bytes')).toEqual({ v: 5, id });
    expect(() => decodeCursor(encodeCursor('title', 'Abc', id), '-title')).toThrow('CURSOR_INVALID');
    expect(() => decodeCursor(encodeCursor('size_bytes', 'five' as never, id), 'size_bytes')).toThrow('CURSOR_INVALID');
    expect(() => decodeCursor(encodeCursor('created_at', 'not a date', id), 'created_at')).toThrow('CURSOR_INVALID');
  });
});

describe('getDocument (API-DOC-07)', () => {
  it('gives one document with its metadata, uploader, dates, size, page count and the history of its processing', async () => {
    const s = await build();
    await s.make(T1, 1, { metadata: { department: 'finance' }, tags: ['a'] });
    await s.docs.recordStatus(T1, ID(1), 'Processing');
    await s.docs.recordStatus(T1, ID(1), 'Completed');
    const e = await s.service.getDocument(TA, { document_id: ID(1) });
    expect(e.document).toMatchObject({ id: ID(1), metadata: { department: 'finance' }, createdBy: 'u', pageCount: 9, sizeBytes: 1001 });
    expect(e.history?.map((h) => h.status).slice(-2)).toEqual(['Processing', 'Completed']);
  });
  it('treats another tenant, a missing document, a removed one and a hostile identifier as not found; the administrator is refused', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2); await s.docs.remove(T1, ID(2));
    for (const [c, id] of [[OTHER, ID(1)], [TA, ID(9)], [TA, ID(2)]] as const) expect(await code(s.service.getDocument(c, { document_id: id }))).toBe('NOT_FOUND');
    for (const id of ["x'; DROP TABLE documents;--", '', '../x']) expect(await code(s.service.getDocument(TA, { document_id: id }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.getDocument(ADMIN, { document_id: ID(1) }))).toBe('FORBIDDEN');
  });
});
