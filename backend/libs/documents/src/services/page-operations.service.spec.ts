/**
 * @file    page-operations.service.spec.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Tests of page operations. In plain words: steps are checked against the document, the answer gives the new page count, the source is unchanged, another tenant sees nothing, and a request can be read back by its job reference.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-002
 * @ac       AC-OPS-05, AC-OPS-06, AC-OPS-07, AC-OPS-08, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-20
 * @subtask  ST-OPS01-002-BE-02
 */


import { InMemoryDocuments } from '../testing/in-memory-documents';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { DocumentOperationsService } from './document-operations.service';
import { PageOperationsService } from './page-operations.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'tb-1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const ID = (n: number) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`;
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));

async function build() {
  const docs = new InMemoryDocuments();
  const ops = new InMemoryOperations();
  const written: Record<string, unknown>[] = [];
  const cache = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(t: string, k: string, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (!cache.has(id)) cache.set(id, await run()); return cache.get(id) as T; } };
  const service = new PageOperationsService(ops, docs, { statusOf: async () => 'active' }, { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never);
  const make = async (tenantId: string, n: number, over: Record<string, unknown> = {}) => {
    const d = await docs.save({ id: ID(n), tenantId, title: `Doc ${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 10, contentHash: String(n).repeat(64).slice(0, 64), storageKey: `k${n}`, createdBy: 'u', pageCount: 9, ...over } as never);
    const row = docs.rows.find((x) => x.id === d.id); if (row) row.status = (over.status as typeof row.status) ?? 'Queued';
    return d;
  };
  return { docs, ops, written, service, make, reads: new DocumentOperationsService(ops) };
}

describe('changePages (API-DOC-20)', () => {
  it('queues the steps in order, answers the new page count and leaves the source unchanged', async () => {
    const s = await build();
    await s.make(T1, 1);
    const before = JSON.stringify(s.docs.rows);
    const r = await s.service.changePages(TA, ID(1), { steps: [{ action: 'rotate', pages: ['1-2'], degrees: 90 }, { action: 'delete', pages: ['9'] }, { action: 'extract', pages: ['1-5'] }] });
    expect(r.pagesAfter).toBe(5);
    expect(s.ops.rows[0]).toMatchObject({ id: r.jobId, kind: 'pages', sourceIds: [ID(1)], state: 'queued', params: { pages_before: 9, pages_after: 5 } });
    expect((s.ops.rows[0].params.steps as { action: string }[]).map((x) => x.action)).toEqual(['rotate', 'delete', 'extract']);
    expect(JSON.stringify(s.docs.rows)).toBe(before);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.pages_requested', result: 'success', detail: { steps: 3, actions: ['rotate', 'delete', 'extract'], pages_after: 5 } });
  });
  it('takes pages from another document of the tenant and names one that cannot be used', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2, { pageCount: 4 }); await s.make(T1, 3, { status: 'Quarantined' }); await s.make(T2, 4);
    const ok = await s.service.changePages(TA, ID(1), { steps: [{ action: 'insert', document_id: ID(2), pages: ['1-2'], after_page: 9 }] });
    expect(ok.pagesAfter).toBe(11);
    expect(s.ops.rows[0].sourceIds).toEqual([ID(1), ID(2)]);
    expect(await fieldsOf(s.service.changePages(TA, ID(1), { steps: [{ action: 'rotate', degrees: 90 }, { action: 'insert', document_id: ID(3), after_page: 0 }] }))).toEqual(['steps[1].document_id: is in quarantine and cannot be used']);
    expect(await code(s.service.changePages(TA, ID(1), { steps: [{ action: 'insert', document_id: ID(4), after_page: 0 }] }))).toBe('NOT_FOUND');
  });
  it('refuses a step that does not fit and queues nothing', async () => {
    const s = await build();
    await s.make(T1, 1);
    expect(await fieldsOf(s.service.changePages(TA, ID(1), { steps: [{ action: 'delete', pages: ['1-9'] }] }))).toEqual(['steps[0].pages: would leave the document with no pages']);
    expect(await fieldsOf(s.service.changePages(TA, ID(1), { steps: [{ action: 'rotate', pages: ['12'], degrees: 90 }] }))).toEqual(['steps[0].pages[0]: 12 is outside the document (it has 9 pages)']);
    expect(s.ops.rows).toHaveLength(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', detail: { code: 'VALIDATION_FAILED', operation: 'pages' } });
  });
  it('cannot check steps when the page count is unknown and refuses a source that is not usable', async () => {
    const s = await build();
    await s.make(T1, 1, { pageCount: undefined }); await s.make(T1, 2, { status: 'Failed' });
    expect(await code(s.service.changePages(TA, ID(1), { steps: [{ action: 'rotate', degrees: 90 }] }))).toBe('VALIDATION_FAILED');
    expect(await fieldsOf(s.service.changePages(TA, ID(2), { steps: [{ action: 'rotate', degrees: 90 }] }))).toEqual(['document_id: failed its checks and cannot be used']);
  });
  it('treats another tenant, a missing document and a hostile identifier as not found; the administrator is refused', async () => {
    const s = await build();
    await s.make(T1, 1);
    for (const id of [ID(1), ID(9), "x'; DROP TABLE documents;--", '']) expect(await code(s.service.changePages(OTHER, id, { steps: [{ action: 'rotate', degrees: 90 }] }))).toBe('NOT_FOUND');
    expect(await code(s.service.changePages(ADMIN, ID(1), { steps: [{ action: 'rotate', degrees: 90 }] }))).toBe('FORBIDDEN');
    expect(s.ops.rows).toHaveLength(0);
  });
  it('gives the first answer for a repeated key', async () => {
    const s = await build();
    await s.make(T1, 1);
    const a = await s.service.changePages(TA, ID(1), { steps: [{ action: 'rotate', degrees: 90 }] }, 'k');
    expect(await s.service.changePages(TA, ID(1), { steps: [{ action: 'rotate', degrees: 90 }] }, 'k')).toEqual(a);
    expect(s.ops.rows).toHaveLength(1);
  });
});

describe('getOperation', () => {
  it('shows a request to its own tenant only', async () => {
    const s = await build();
    await s.make(T1, 1);
    const r = await s.service.changePages(TA, ID(1), { steps: [{ action: 'rotate', degrees: 90 }] });
    expect(await s.reads.getOperation(TA, r.jobId)).toMatchObject({ id: r.jobId, kind: 'pages', state: 'queued' });
    expect(await code(s.reads.getOperation(OTHER, r.jobId))).toBe('NOT_FOUND');
    expect(await code(s.reads.getOperation(TA, 'not-an-id'))).toBe('NOT_FOUND');
    expect(await code(s.reads.getOperation(ADMIN, r.jobId))).toBe('FORBIDDEN');
  });
});
