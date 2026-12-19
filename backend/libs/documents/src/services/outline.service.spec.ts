/**
 * @file    outline.service.spec.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Tests of bookmarks and outline. In plain words: bookmarks are checked for title, page and nesting, pages are checked against the document, supplied bookmarks are marked as the author's, generation is queued, the original is untouched, and a document that cannot be used or belongs to another tenant is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-006
 * @ac       AC-OPS-21, AC-OPS-22, AC-OPS-23, AC-OPS-24, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-25
 * @subtask  ST-OPS01-006-BE-02
 */


import { InMemoryDocuments } from '../testing/in-memory-documents';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { checkOutline, checkOutlinePages } from '../operations/outline-rules';
import { OutlineService } from './outline.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'tb-1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const ID = (n: number) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`;
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));
const names = (run: () => unknown): string[] => { try { run(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };
const tree = [{ title: 'Intro', page: 1, level: 1 }, { title: 'Scope', page: 2, level: 2 }, { title: 'Terms', page: 4, level: 1 }];

async function build(status = 'active') {
  const docs = new InMemoryDocuments();
  const ops = new InMemoryOperations();
  const written: Record<string, unknown>[] = [];
  const cache = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(t: string, k: string, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (!cache.has(id)) cache.set(id, await run()); return cache.get(id) as T; } };
  const service = new OutlineService(ops, docs, { statusOf: async () => status }, { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never);
  const make = async (tenantId: string, n: number, over: Record<string, unknown> = {}) => {
    const d = await docs.save({ id: ID(n), tenantId, title: `Doc ${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 1000, contentHash: String(n).repeat(64).slice(0, 64), storageKey: `k${n}`, createdBy: 'u', pageCount: 9, ...over } as never);
    const row = docs.rows.find((x) => x.id === d.id); if (row) row.status = (over.status as typeof row.status) ?? 'Queued';
    return d;
  };
  return { docs, ops, written, service, make };
}

describe('checkOutline', () => {
  it('reads supplied bookmarks, defaults the level to 1 and marks them as the author\'s', () => {
    const r = checkOutline({ bookmarks: [...tree, { title: ' Annex ', page: 9 }] });
    expect(r.mode).toBe('set');
    expect(r.bookmarks.map((b) => [b.title, b.page, b.level, b.generated])).toEqual([['Intro', 1, 1, false], ['Scope', 2, 2, false], ['Terms', 4, 1, false], ['Annex', 9, 1, false]]);
  });
  it('accepts an empty list (removes the bookmarks) and a generate request with its depth', () => {
    expect(checkOutline({ bookmarks: [] }).bookmarks).toEqual([]);
    expect(checkOutline({ mode: 'generate' })).toMatchObject({ mode: 'generate', maxLevel: 3 });
    expect(checkOutline({ mode: 'generate', max_level: 5 }).maxLevel).toBe(5);
  });
  it('names every wrong field', () => {
    expect(names(() => checkOutline({}))).toEqual(['bookmarks']);
    expect(names(() => checkOutline({ mode: 'edit' }))).toEqual(['mode']);
    expect(names(() => checkOutline({ bookmarks: 'x' }))).toEqual(['bookmarks']);
    expect(names(() => checkOutline({ bookmarks: Array(501).fill(tree[0]) }))).toEqual(['bookmarks']);
    expect(names(() => checkOutline({ bookmarks: tree, extra: 1 }))).toEqual(['extra']);
    expect(names(() => checkOutline({ mode: 'generate', bookmarks: tree }))).toEqual(['bookmarks']);
    expect(names(() => checkOutline({ mode: 'generate', max_level: 7 }))).toEqual(['max_level']);
    expect(names(() => checkOutline({ bookmarks: [5] }))).toEqual(['bookmarks[0]']);
    expect(names(() => checkOutline({ bookmarks: [{ title: '', page: 0, level: 9, more: 1 }] }))).toEqual(['bookmarks[0].more', 'bookmarks[0].title', 'bookmarks[0].page', 'bookmarks[0].level']);
    expect(names(() => checkOutline({ bookmarks: [{ title: 'a\u0000', page: 1.5 }] }))).toEqual(['bookmarks[0].title', 'bookmarks[0].page']);
    expect(names(() => checkOutline({ bookmarks: [{ title: 'x'.repeat(201), page: 1 }] }))).toEqual(['bookmarks[0].title']);
  });
  it('requires the levels to nest', () => {
    expect(names(() => checkOutline({ bookmarks: [{ title: 'a', page: 1, level: 2 }] }))).toEqual(['bookmarks[0].level']);
    expect(names(() => checkOutline({ bookmarks: [{ title: 'a', page: 1, level: 1 }, { title: 'b', page: 2, level: 3 }] }))).toEqual(['bookmarks[1].level']);
    expect(names(() => checkOutline({ bookmarks: [{ title: 'a', page: 1, level: 1 }, { title: 'b', page: 2, level: 2 }, { title: 'c', page: 3, level: 3 }, { title: 'd', page: 4, level: 1 }] }))).toEqual([]);
  });
});

describe('checkOutlinePages', () => {
  it('names each page outside the document', () => {
    const b = checkOutline({ bookmarks: [{ title: 'a', page: 3 }, { title: 'b', page: 12 }, { title: 'c', page: 10 }] }).bookmarks;
    expect(names(() => checkOutlinePages(b, 9))).toEqual(['bookmarks[1].page', 'bookmarks[2].page']);
    expect(names(() => checkOutlinePages(b, undefined))).toEqual(['bookmarks']);
    expect(names(() => checkOutlinePages([], undefined))).toEqual([]);
  });
});

describe('setOutline (API-DOC-25)', () => {
  it('queues supplied bookmarks as the author\'s and leaves the original unchanged', async () => {
    const s = await build();
    await s.make(T1, 1);
    const before = JSON.stringify(s.docs.rows);
    const r = await s.service.setOutline(TA, ID(1), { bookmarks: tree });
    expect(r).toMatchObject({ mode: 'set', bookmarks: 3 });
    expect(s.ops.rows[0]).toMatchObject({ id: r.jobId, kind: 'outline', sourceIds: [ID(1)], state: 'queued', params: { mode: 'set', generated: false } });
    expect((s.ops.rows[0].params as { bookmarks: { generated: boolean }[] }).bookmarks.every((b) => !b.generated)).toBe(true);
    expect(JSON.stringify(s.docs.rows)).toBe(before);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.outline_requested', result: 'success', detail: { mode: 'set', bookmarks: 3, deepest_level: 2 } });
  });
  it('queues a generate request marked as generated', async () => {
    const s = await build();
    await s.make(T1, 1, { pageCount: undefined });
    const r = await s.service.setOutline(TA, ID(1), { mode: 'generate', max_level: 2 });
    expect(r.mode).toBe('generate');
    expect(r.bookmarks).toBeUndefined();
    expect(s.ops.rows[0].params).toEqual({ mode: 'generate', max_level: 2, generated: true });
  });
  it('refuses a wrong body, a page outside the document and a source that cannot be used', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2, { status: 'Quarantined' }); await s.make(T1, 3, { pageCount: undefined });
    expect(await fieldsOf(s.service.setOutline(TA, ID(1), { bookmarks: [{ title: '', page: 1 }] }))).toEqual(['bookmarks[0].title']);
    expect(await fieldsOf(s.service.setOutline(TA, ID(1), { bookmarks: [{ title: 'a', page: 10 }] }))).toEqual(['bookmarks[0].page']);
    expect(await fieldsOf(s.service.setOutline(TA, ID(2), { bookmarks: tree }))).toEqual(['document_id']);
    expect(await fieldsOf(s.service.setOutline(TA, ID(3), { bookmarks: tree }))).toEqual(['bookmarks']);
    expect(s.ops.rows).toHaveLength(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', detail: { code: 'VALIDATION_FAILED', operation: 'outline' } });
  });
  it('treats another tenant, a missing document and a hostile identifier as not found; the administrator is refused', async () => {
    const s = await build();
    await s.make(T1, 1);
    for (const id of [ID(1), ID(9), "x'; DROP TABLE documents;--", '']) expect(await code(s.service.setOutline(OTHER, id, { bookmarks: tree }))).toBe('NOT_FOUND');
    expect(await code(s.service.setOutline(ADMIN, ID(1), { bookmarks: tree }))).toBe('FORBIDDEN');
    expect(s.ops.rows).toHaveLength(0);
  });
  it('gives the first answer for a repeated key and refuses a closed tenant', async () => {
    const s = await build();
    await s.make(T1, 1);
    const a = await s.service.setOutline(TA, ID(1), { bookmarks: tree }, 'k');
    expect(await s.service.setOutline(TA, ID(1), { bookmarks: tree }, 'k')).toEqual(a);
    expect(s.ops.rows).toHaveLength(1);
    const closed = await build('removed');
    expect(await code(closed.service.setOutline(TA, ID(1), { bookmarks: tree }))).toBe('TRANSITION_REFUSED');
  });
});
