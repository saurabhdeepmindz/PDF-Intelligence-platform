/**
 * @file    flatten.service.spec.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Tests of flatten and sanitise. In plain words: the actions are checked, the caller chooses which to apply, the answer lists them, the original is untouched, and a document that cannot be used or belongs to another tenant is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-007
 * @ac       AC-OPS-25, AC-OPS-26, AC-OPS-27, AC-OPS-28, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-24
 * @subtask  ST-OPS01-007-BE-02
 */


import { InMemoryDocuments } from '../testing/in-memory-documents';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { checkFlatten } from '../operations/flatten-rules';
import { FlattenService } from './flatten.service';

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
  const service = new FlattenService(ops, docs, { statusOf: async () => status }, { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never);
  const make = async (tenantId: string, n: number, over: Record<string, unknown> = {}) => {
    const d = await docs.save({ id: ID(n), tenantId, title: `Doc ${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 1000, contentHash: String(n).repeat(64).slice(0, 64), storageKey: `k${n}`, createdBy: 'u', pageCount: 9, ...over } as never);
    const row = docs.rows.find((x) => x.id === d.id); if (row) row.status = (over.status as typeof row.status) ?? 'Queued';
    return d;
  };
  return { docs, ops, written, service, make };
}

describe('checkFlatten', () => {
  it('keeps the actions chosen, in the order of the contract, so that metadata can be kept', () => {
    expect(checkFlatten({ actions: ['remove_scripts', 'flatten_forms'] }).actions).toEqual(['flatten_forms', 'remove_scripts']);
    expect(checkFlatten({ actions: ['flatten_forms', 'flatten_annotations', 'remove_scripts', 'remove_hidden_content'] }).actions).not.toContain('remove_metadata');
    expect(checkFlatten({ actions: ['remove_metadata'], title: ' Clean ' })).toEqual({ actions: ['remove_metadata'], title: 'Clean' });
  });
  it('names every wrong field', () => {
    expect(names(() => checkFlatten({}))).toEqual(['actions']);
    expect(names(() => checkFlatten({ actions: [] }))).toEqual(['actions']);
    expect(names(() => checkFlatten({ actions: 'flatten_forms' }))).toEqual(['actions']);
    expect(names(() => checkFlatten({ actions: ['shred'] }))).toEqual(['actions[0]']);
    expect(names(() => checkFlatten({ actions: [3] }))).toEqual(['actions[0]']);
    expect(names(() => checkFlatten({ actions: ['flatten_forms', 'flatten_forms'] }))).toEqual(['actions[1]']);
    expect(names(() => checkFlatten({ actions: ['flatten_forms'], extra: 1, title: ' ' }))).toEqual(['extra', 'title']);
    expect(names(() => checkFlatten({ actions: ['flatten_forms'], title: 'x'.repeat(201) }))).toEqual(['title']);
  });
});

describe('flattenDocument (API-DOC-24)', () => {
  it('queues the chosen actions, lists them in the answer and leaves the original unchanged', async () => {
    const s = await build();
    await s.make(T1, 1);
    const before = JSON.stringify(s.docs.rows);
    const r = await s.service.flattenDocument(TA, ID(1), { actions: ['remove_hidden_content', 'flatten_forms'] });
    expect(r.actions).toEqual(['flatten_forms', 'remove_hidden_content']);
    expect(s.ops.rows[0]).toMatchObject({ id: r.jobId, kind: 'flatten', sourceIds: [ID(1)], state: 'queued', params: { actions: ['flatten_forms', 'remove_hidden_content'] } });
    expect(JSON.stringify(s.docs.rows)).toBe(before);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.flatten_requested', result: 'success', detail: { actions: ['flatten_forms', 'remove_hidden_content'] } });
  });
  it('refuses a wrong body and a source that cannot be used', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2, { status: 'Quarantined' });
    expect(await fieldsOf(s.service.flattenDocument(TA, ID(1), { actions: [] }))).toEqual(['actions']);
    expect(await fieldsOf(s.service.flattenDocument(TA, ID(2), { actions: ['flatten_forms'] }))).toEqual(['document_id']);
    expect(s.ops.rows).toHaveLength(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', detail: { code: 'VALIDATION_FAILED', operation: 'flatten' } });
  });
  it('treats another tenant, a missing document and a hostile identifier as not found; the administrator is refused', async () => {
    const s = await build();
    await s.make(T1, 1);
    for (const id of [ID(1), ID(9), "x'; DROP TABLE documents;--", '']) expect(await code(s.service.flattenDocument(OTHER, id, { actions: ['flatten_forms'] }))).toBe('NOT_FOUND');
    expect(await code(s.service.flattenDocument(ADMIN, ID(1), { actions: ['flatten_forms'] }))).toBe('FORBIDDEN');
    expect(s.ops.rows).toHaveLength(0);
  });
  it('gives the first answer for a repeated key and refuses a closed tenant', async () => {
    const s = await build();
    await s.make(T1, 1);
    const a = await s.service.flattenDocument(TA, ID(1), { actions: ['remove_scripts'] }, 'k');
    expect(await s.service.flattenDocument(TA, ID(1), { actions: ['remove_scripts'] }, 'k')).toEqual(a);
    expect(s.ops.rows).toHaveLength(1);
    const closed = await build('removed');
    expect(await code(closed.service.flattenDocument(TA, ID(1), { actions: ['remove_scripts'] }))).toBe('TRANSITION_REFUSED');
  });
});
