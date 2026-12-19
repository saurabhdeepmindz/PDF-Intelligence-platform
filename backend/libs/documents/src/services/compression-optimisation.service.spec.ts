/**
 * @file    compression-optimisation.service.spec.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Tests of compression and its rules. In plain words: a quality level is needed, the size before is answered, the original is kept unless the caller asks to replace it, a document that cannot be used or belongs to another tenant is refused, and the request is audited.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-003
 * @ac       AC-OPS-09, AC-OPS-10, AC-OPS-11, AC-OPS-12, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-21
 * @subtask  ST-OPS01-003-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryDocuments } from '../testing/in-memory-documents';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { checkCompress } from '../operations/compression-rules';
import { CompressionOptimisationService } from './compression-optimisation.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: 'ta-1', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'tb-1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const ID = (n: number) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`;
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string; problem: string }[] }) => (e.fields ?? []).map((f) => `${f.field}: ${f.problem}`));
const names = (run: () => unknown): string[] => { try { run(); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };

async function build(status = 'active') {
  const docs = new InMemoryDocuments();
  const ops = new InMemoryOperations();
  const written: Record<string, unknown>[] = [];
  const cache = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(t: string, k: string, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (!cache.has(id)) cache.set(id, await run()); return cache.get(id) as T; } };
  const service = new CompressionOptimisationService(ops, docs, { statusOf: async () => status }, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never);
  const make = async (tenantId: string, n: number, over: Record<string, unknown> = {}) => {
    const d = await docs.save({ id: ID(n), tenantId, title: `Doc ${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 48_000_000, contentHash: String(n).repeat(64).slice(0, 64), storageKey: `k${n}`, createdBy: 'u', pageCount: 9, ...over } as never);
    const row = docs.rows.find((x) => x.id === d.id); if (row) row.status = (over.status as typeof row.status) ?? 'Queued';
    return d;
  };
  return { docs, ops, written, service, make };
}

describe('checkCompress', () => {
  it('needs a quality level and defaults the web view to on and replacing to off', () => {
    const v = new RequestValidator();
    expect(checkCompress(v, { quality: 'medium' })).toEqual({ quality: 'medium', webOptimise: true, replaceOriginal: false });
    expect(checkCompress(v, { quality: 'low', web_optimise: false, replace_original: true })).toEqual({ quality: 'low', webOptimise: false, replaceOriginal: true });
    expect(names(() => checkCompress(v, {}))).toEqual(['quality']);
    expect(names(() => checkCompress(v, { quality: 'best' }))).toEqual(['quality']);
    expect(names(() => checkCompress(v, { quality: 'high', web_optimise: 'yes', replace_original: 1 }))).toEqual(['web_optimise', 'replace_original']);
    expect(names(() => checkCompress(v, { quality: 'high', extra: 1 }))).toEqual(['extra']);
    expect(names(() => checkCompress(v, null))).toEqual(['quality']);
  });
});

describe('compressDocument (API-DOC-21)', () => {
  it('queues the request, answers the size before and leaves the original unchanged', async () => {
    const s = await build();
    await s.make(T1, 1);
    const before = JSON.stringify(s.docs.rows);
    const r = await s.service.compressDocument(TA, ID(1), { quality: 'medium' });
    expect(r.sizeBeforeBytes).toBe(48_000_000);
    expect(s.ops.rows[0]).toMatchObject({ id: r.jobId, kind: 'compress', sourceIds: [ID(1)], state: 'queued', params: { quality: 'medium', web_optimise: true, replace_original: false, size_before_bytes: 48_000_000 } });
    expect(JSON.stringify(s.docs.rows)).toBe(before);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.compress_requested', result: 'success', detail: { quality: 'medium', replace_original: false } });
  });
  it('records that the caller asked to replace the original', async () => {
    const s = await build();
    await s.make(T1, 1);
    await s.service.compressDocument(TA, ID(1), { quality: 'high', replace_original: true, web_optimise: false });
    expect(s.ops.rows[0].params).toMatchObject({ replace_original: true, web_optimise: false });
    expect(s.written.at(-1)).toMatchObject({ detail: { replace_original: true } });
  });
  it('refuses a wrong body, and a source that cannot be used, and queues nothing', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2, { status: 'Quarantined' }); await s.make(T1, 3, { status: 'Failed' });
    expect(await fieldsOf(s.service.compressDocument(TA, ID(1), { quality: 'best' }))).toEqual(['quality: is not an allowed value']);
    expect(await fieldsOf(s.service.compressDocument(TA, ID(2), { quality: 'low' }))).toEqual(['document_id: is in quarantine and cannot be used']);
    expect(await fieldsOf(s.service.compressDocument(TA, ID(3), { quality: 'low' }))).toEqual(['document_id: failed its checks and cannot be used']);
    expect(s.ops.rows).toHaveLength(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', detail: { code: 'VALIDATION_FAILED', operation: 'compress' } });
  });
  it('treats another tenant, a missing document and a hostile identifier as not found; the administrator is refused', async () => {
    const s = await build();
    await s.make(T1, 1);
    for (const id of [ID(1), ID(9), "x'; DROP TABLE documents;--", '']) expect(await code(s.service.compressDocument(OTHER, id, { quality: 'low' }))).toBe('NOT_FOUND');
    expect(await code(s.service.compressDocument(ADMIN, ID(1), { quality: 'low' }))).toBe('FORBIDDEN');
    expect(s.ops.rows).toHaveLength(0);
  });
  it('gives the first answer for a repeated key and refuses a closed tenant', async () => {
    const s = await build();
    await s.make(T1, 1);
    const a = await s.service.compressDocument(TA, ID(1), { quality: 'low' }, 'k');
    expect(await s.service.compressDocument(TA, ID(1), { quality: 'low' }, 'k')).toEqual(a);
    expect(s.ops.rows).toHaveLength(1);
    const closed = await build('removed');
    expect(await code(closed.service.compressDocument(TA, ID(1), { quality: 'low' }))).toBe('TRANSITION_REFUSED');
  });
});
