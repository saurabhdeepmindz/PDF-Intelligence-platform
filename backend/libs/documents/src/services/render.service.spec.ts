/**
 * @file    render.service.spec.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Tests of page pictures. In plain words: the page, the format and the resolution are checked against the document, an identical request is answered from the first one, the original is untouched, and a document that cannot be used or belongs to another tenant is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-009
 * @ac       AC-OPS-33, AC-OPS-34, AC-OPS-35, AC-OPS-36, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-17
 * @subtask  ST-OPS01-009-BE-02
 */


import { InMemoryDocuments } from '../testing/in-memory-documents';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { checkRender } from '../operations/render-rules';
import { RenderService } from './render.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'tb-1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const ID = (n: number) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`;
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));
const names = (run: () => unknown): string[] => { try { run(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };

async function build(status = 'active') {
  const docs = new InMemoryDocuments();
  const ops = new InMemoryOperations();
  const written: Record<string, unknown>[] = [];
  const cache = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(t: string, k: string, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (!cache.has(id)) cache.set(id, await run()); return cache.get(id) as T; } };
  const service = new RenderService(ops, docs, { statusOf: async () => status }, { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never);
  const make = async (tenantId: string, n: number, over: Record<string, unknown> = {}) => {
    const d = await docs.save({ id: ID(n), tenantId, title: `Doc ${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 1000, contentHash: String(n).repeat(64).slice(0, 64), storageKey: `k${n}`, createdBy: 'u', pageCount: 9, ...over } as never);
    const row = docs.rows.find((x) => x.id === d.id); if (row) row.status = (over.status as typeof row.status) ?? 'Queued';
    return d;
  };
  return { docs, ops, written, service, make };
}

describe('checkRender', () => {
  it('reads one page, a range or the whole document and fills the defaults', () => {
    expect(checkRender('3', undefined, 9)).toMatchObject({ first: 3, last: 3, pages: 1, format: 'png', dpi: 150, key: '3:3:png:d150' });
    expect(checkRender('2-5', { format: 'webp', dpi: '72' }, 9)).toMatchObject({ pages: 4, format: 'webp', dpi: 72 });
    expect(checkRender('all', { format: 'jpeg' }, 9)).toMatchObject({ first: 1, last: 9, pages: 9 });
    expect(checkRender('1', { thumbnail: 'true' }, 9)).toMatchObject({ width: 256, key: '1:1:png:w256' });
    expect(checkRender('1', { thumbnail: 'true' }, 9).dpi).toBeUndefined();
  });
  it('names every wrong part', () => {
    expect(names(() => checkRender('x', undefined, 9))).toEqual(['page_number']);
    expect(names(() => checkRender('0', undefined, 9))).toEqual(['page_number']);
    expect(names(() => checkRender('5-2', undefined, 9))).toEqual(['page_number']);
    expect(names(() => checkRender('8-12', undefined, 9))).toEqual(['page_number']);
    expect(names(() => checkRender('1', undefined, undefined))).toEqual(['page_number']);
    expect(names(() => checkRender('all', undefined, undefined))).toEqual(['page_number']);
    expect(names(() => checkRender('1', { format: 'gif', dpi: '500', extra: '1' }, 9))).toEqual(['extra', 'format', 'dpi']);
    expect(names(() => checkRender('1', { dpi: 'abc' }, 9))).toEqual(['dpi']);
    expect(names(() => checkRender('1', { dpi: '35' }, 9))).toEqual(['dpi']);
    expect(names(() => checkRender('1', { thumbnail: 'yes' }, 9))).toEqual(['thumbnail']);
    expect(names(() => checkRender('1', { thumbnail: 'true', dpi: '72' }, 9))).toEqual(['dpi']);
  });
});

describe('renderPages (API-DOC-17)', () => {
  it('queues a render request once and answers the same request from the first one', async () => {
    const s = await build();
    await s.make(T1, 1);
    const a = await s.service.renderPages(TA, ID(1), '2-3', { format: 'webp' });
    expect(a).toMatchObject({ state: 'queued', pages: 2, format: 'webp', dpi: 150 });
    expect(s.ops.rows[0]).toMatchObject({ id: a.jobId, kind: 'render', sourceIds: [ID(1)], params: { render_key: '2:3:webp:d150', first_page: 2, last_page: 3 } });
    const b = await s.service.renderPages(TA, ID(1), '2-3', { format: 'webp' });
    expect(b.jobId).toBe(a.jobId);
    expect(s.ops.rows).toHaveLength(1);
    s.ops.rows[0].state = 'completed';
    expect((await s.service.renderPages(TA, ID(1), '2-3', { format: 'webp' })).state).toBe('completed');
    await s.service.renderPages(TA, ID(1), '2-3', { format: 'png' });
    await s.service.renderPages(TA, ID(1), '2-3', { format: 'webp', dpi: '96' });
    expect(s.ops.rows).toHaveLength(3);
  });
  it('asks again when the earlier request failed, and never reuses another tenant\'s request', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T2, 2);
    const a = await s.service.renderPages(TA, ID(1), '1');
    s.ops.rows[0].state = 'failed';
    expect((await s.service.renderPages(TA, ID(1), '1')).jobId).not.toBe(a.jobId);
    const o = await s.service.renderPages(OTHER, ID(2), '1');
    expect(s.ops.rows.find((r) => r.id === o.jobId)?.tenantId).toBe(T2);
  });
  it('writes the audit entry of a new request only, with the settings and the pages', async () => {
    const s = await build();
    await s.make(T1, 1);
    await s.service.renderPages(TA, ID(1), 'all', { thumbnail: 'true' });
    await s.service.renderPages(TA, ID(1), 'all', { thumbnail: 'true' });
    const mine = s.written.filter((w) => w.action === 'document.render_requested');
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ result: 'success', detail: { pages: 9, format: 'png', width: 256, first_page: 1, last_page: 9 } });
  });
  it('refuses a wrong request and a source that cannot be used', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2, { status: 'Quarantined' });
    expect(await fieldsOf(s.service.renderPages(TA, ID(1), '10'))).toEqual(['page_number']);
    expect(await fieldsOf(s.service.renderPages(TA, ID(1), '1', { format: 'gif' }))).toEqual(['format']);
    expect(await fieldsOf(s.service.renderPages(TA, ID(2), '1'))).toEqual(['document_id']);
    expect(s.ops.rows).toHaveLength(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', detail: { code: 'VALIDATION_FAILED', operation: 'render' } });
  });
  it('treats another tenant, a missing document and a hostile identifier as not found; the administrator is refused; a closed tenant is refused', async () => {
    const s = await build();
    await s.make(T1, 1);
    for (const id of [ID(1), ID(9), "x'; DROP TABLE documents;--", '']) expect(await code(s.service.renderPages(OTHER, id, '1'))).toBe('NOT_FOUND');
    expect(await code(s.service.renderPages(ADMIN, ID(1), '1'))).toBe('FORBIDDEN');
    expect(s.ops.rows).toHaveLength(0);
    const closed = await build('removed');
    expect(await code(closed.service.renderPages(TA, ID(1), '1'))).toBe('TRANSITION_REFUSED');
  });
});
