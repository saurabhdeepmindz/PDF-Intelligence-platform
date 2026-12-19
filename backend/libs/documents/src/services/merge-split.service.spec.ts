/**
 * @file    merge-split.service.spec.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Tests of merge and split. In plain words: the sources are the caller's own and usable, the request is queued for the worker, the sources stay unchanged, a repeat with the same key gives the first answer, and every refusal and request is audited.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-001
 * @ac       AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-18, API-DOC-19
 * @subtask  ST-OPS01-001-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryDocuments } from '../testing/in-memory-documents';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { MergeSplitService } from './merge-split.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'tb-1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));

async function build(status = 'active') {
  const docs = new InMemoryDocuments();
  const ops = new InMemoryOperations();
  const written: Record<string, unknown>[] = [];
  const cache = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(t: string, k: string, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (!cache.has(id)) cache.set(id, await run()); return cache.get(id) as T; } };
  const service = new MergeSplitService(ops, docs, { statusOf: async () => status }, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never);
  const make = async (tenantId: string, n: number, over: Record<string, unknown> = {}) => { const d = await docs.save({ id: `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`, tenantId, title: `Doc ${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 10, contentHash: String(n).repeat(64).slice(0, 64), storageKey: `k${n}`, createdBy: 'u', pageCount: 9, ...over } as never); const row = docs.rows.find((x) => x.id === d.id); if (row) row.status = (over.status as typeof row.status) ?? 'Queued'; return d; };
  return { docs, ops, written, service, make };
}
const ID = (n: number) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`;

describe('mergeDocuments (API-DOC-18)', () => {
  it('queues one request with the sources in the order given and leaves the sources unchanged', async () => {
    const s = await build();
    for (const n of [1, 2, 3]) await s.make(T1, n);
    const before = JSON.stringify(s.docs.rows);
    const r = await s.service.mergeDocuments(TA, { document_ids: [ID(3), ID(1), ID(2)], title: 'Joined' });
    expect(s.ops.rows).toHaveLength(1);
    expect(s.ops.rows[0]).toMatchObject({ id: r.jobId, tenantId: T1, kind: 'merge', sourceIds: [ID(3), ID(1), ID(2)], params: { title: 'Joined' }, state: 'queued', requestedBy: 'ta-1' });
    expect(JSON.stringify(s.docs.rows)).toBe(before);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.merge_requested', result: 'success', targetId: r.jobId, detail: { sources: 3 } });
  });
  it('treats a document of another tenant, or one that does not exist, as not found and queues nothing', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T2, 2);
    expect(await code(s.service.mergeDocuments(TA, { document_ids: [ID(1), ID(2)] }))).toBe('NOT_FOUND');
    expect(await code(s.service.mergeDocuments(TA, { document_ids: [ID(1), ID(9)] }))).toBe('NOT_FOUND');
    expect(s.ops.rows).toHaveLength(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', result: 'refused', detail: { code: 'NOT_FOUND', operation: 'merge' } });
  });
  it('names each source that is in quarantine, failed or not yet checked', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2, { status: 'Quarantined' }); await s.make(T1, 3, { status: 'Failed' }); await s.make(T1, 4, { status: 'Uploaded' });
    expect(await fieldsOf(s.service.mergeDocuments(TA, { document_ids: [ID(1), ID(2), ID(3), ID(4)] }))).toEqual([
      'document_ids[1]: is in quarantine and cannot be used', 'document_ids[2]: failed its checks and cannot be used', 'document_ids[3]: has not been checked yet and cannot be used']);
    expect(s.ops.rows).toHaveLength(0);
  });
  it('refuses a wrong body and records the code only', async () => {
    const s = await build();
    expect(await code(s.service.mergeDocuments(TA, { document_ids: [ID(1)] }))).toBe('VALIDATION_FAILED');
    expect(JSON.stringify(s.written)).not.toContain(ID(1));
  });
  it('refuses the platform administrator, a closed tenant and a repeated key gives the first answer', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2);
    expect(await code(s.service.mergeDocuments(ADMIN, { document_ids: [ID(1), ID(2)] }))).toBe('FORBIDDEN');
    const a = await s.service.mergeDocuments(TA, { document_ids: [ID(1), ID(2)] }, 'k1');
    const b = await s.service.mergeDocuments(TA, { document_ids: [ID(1), ID(2)] }, 'k1');
    expect(b).toEqual(a);
    expect(s.ops.rows).toHaveLength(1);
    const closed = await build('removed');
    expect(await code(closed.service.mergeDocuments(TA, { document_ids: [ID(1), ID(2)] }))).toBe('TRANSITION_REFUSED');
  });
});

describe('splitDocument (API-DOC-19)', () => {
  it('queues a split by ranges, every N pages or size, with the source unchanged', async () => {
    const s = await build();
    await s.make(T1, 1);
    const before = JSON.stringify(s.docs.rows);
    await s.service.splitDocument(TA, ID(1), { mode: 'ranges', ranges: ['1-3', '4-'] });
    await s.service.splitDocument(TA, ID(1), { mode: 'every_pages', every_pages: 2 });
    await s.service.splitDocument(TA, ID(1), { mode: 'max_mb', max_mb: 5 });
    expect(s.ops.rows.map((o) => [o.kind, o.sourceIds, o.params])).toEqual([
      ['split', [ID(1)], { mode: 'ranges', ranges: ['1-3', '4-'] }], ['split', [ID(1)], { mode: 'every_pages', every_pages: 2 }], ['split', [ID(1)], { mode: 'max_mb', max_mb: 5 }]]);
    expect(JSON.stringify(s.docs.rows)).toBe(before);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.split_requested', detail: { mode: 'max_mb' } });
  });
  it('names a range outside the document and queues nothing', async () => {
    const s = await build();
    await s.make(T1, 1);
    expect(await fieldsOf(s.service.splitDocument(TA, ID(1), { mode: 'ranges', ranges: ['1-3', '8-12'] }))).toEqual(['ranges[1]: 8-12 is outside the document (it has 9 pages)']);
    expect(s.ops.rows).toHaveLength(0);
  });
  it('cannot check ranges for a document whose page count is not known, but can split it by size', async () => {
    const s = await build();
    await s.make(T1, 1, { pageCount: undefined });
    expect(await code(s.service.splitDocument(TA, ID(1), { mode: 'ranges', ranges: ['1'] }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.splitDocument(TA, ID(1), { mode: 'max_mb', max_mb: 1 }))).toBe('OK');
  });
  it('refuses a split that would make too many parts', async () => {
    const s = await build();
    await s.make(T1, 1, { pageCount: 500 });
    expect(await fieldsOf(s.service.splitDocument(TA, ID(1), { mode: 'every_pages', every_pages: 1 }))).toEqual(['every_pages: would make more than 100 parts']);
  });
  it('treats another tenant, a missing document and a hostile identifier as not found; a quarantined source is refused', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2, { status: 'Quarantined' });
    for (const id of [ID(1), ID(9), "x'; DROP TABLE documents;--", '..%2f..', '']) {
      expect(await code(s.service.splitDocument(OTHER, id, { mode: 'max_mb', max_mb: 1 }))).toBe('NOT_FOUND');
    }
    expect(await fieldsOf(s.service.splitDocument(TA, ID(2), { mode: 'max_mb', max_mb: 1 }))).toEqual(['document_id: is in quarantine and cannot be used']);
    expect(await code(s.service.splitDocument(ADMIN, ID(1), { mode: 'max_mb', max_mb: 1 }))).toBe('FORBIDDEN');
    expect(s.ops.rows).toHaveLength(0);
  });
});
