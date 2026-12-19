/**
 * @file    pdfa.service.spec.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * Tests of PDF/A conversion. In plain words: the level is the choice of the caller and is checked, the answer shows it, the original is untouched, and a document that cannot be used or belongs to another tenant is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-008
 * @ac       AC-OPS-29, AC-OPS-30, AC-OPS-31, AC-OPS-32, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract API-DOC-37
 * @subtask  ST-OPS01-008-BE-02
 */


import { InMemoryDocuments } from '../testing/in-memory-documents';
import { InMemoryOperations } from '../testing/in-memory-operations';
import { checkPdfa } from '../operations/pdfa-rules';
import { PdfaService } from './pdfa.service';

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
  const service = new PdfaService(ops, docs, { statusOf: async () => status }, { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } }, idempotency as never);
  const make = async (tenantId: string, n: number, over: Record<string, unknown> = {}) => {
    const d = await docs.save({ id: ID(n), tenantId, title: `Doc ${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `d${n}.pdf`, contentType: 'application/pdf', sizeBytes: 1000, contentHash: String(n).repeat(64).slice(0, 64), storageKey: `k${n}`, createdBy: 'u', pageCount: 9, ...over } as never);
    const row = docs.rows.find((x) => x.id === d.id); if (row) row.status = (over.status as typeof row.status) ?? 'Queued';
    return d;
  };
  return { docs, ops, written, service, make };
}

describe('checkPdfa', () => {
  it('needs a level of the list and keeps a title', () => {
    expect(checkPdfa({ level: '2b' })).toEqual({ level: '2b' });
    expect(checkPdfa({ level: '3b', title: ' Archive ' })).toEqual({ level: '3b', title: 'Archive' });
  });
  it('names every wrong field', () => {
    expect(names(() => checkPdfa({}))).toEqual(['level']);
    expect(names(() => checkPdfa({ level: '4u' }))).toEqual(['level']);
    expect(names(() => checkPdfa({ level: 2 }))).toEqual(['level']);
    expect(names(() => checkPdfa({ level: '1b', extra: 1, title: ' ' }))).toEqual(['extra', 'title']);
    expect(names(() => checkPdfa({ level: '1b', title: 'x'.repeat(201) }))).toEqual(['title']);
  });
});

describe('convertToPdfa (API-DOC-37)', () => {
  it('queues the chosen level, shows it in the answer and leaves the original unchanged', async () => {
    const s = await build();
    await s.make(T1, 1);
    const before = JSON.stringify(s.docs.rows);
    const r = await s.service.convertToPdfa(TA, ID(1), { level: '2b' });
    expect(r.level).toBe('2b');
    expect(s.ops.rows[0]).toMatchObject({ id: r.jobId, kind: 'pdfa', sourceIds: [ID(1)], state: 'queued', params: { level: '2b' } });
    expect(JSON.stringify(s.docs.rows)).toBe(before);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.pdfa_requested', result: 'success', detail: { level: '2b' } });
  });
  it('refuses a wrong body and a source that cannot be used', async () => {
    const s = await build();
    await s.make(T1, 1); await s.make(T1, 2, { status: 'Quarantined' });
    expect(await fieldsOf(s.service.convertToPdfa(TA, ID(1), {}))).toEqual(['level']);
    expect(await fieldsOf(s.service.convertToPdfa(TA, ID(2), { level: '1b' }))).toEqual(['document_id']);
    expect(s.ops.rows).toHaveLength(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', detail: { code: 'VALIDATION_FAILED', operation: 'pdfa' } });
  });
  it('treats another tenant, a missing document and a hostile identifier as not found; the administrator is refused', async () => {
    const s = await build();
    await s.make(T1, 1);
    for (const id of [ID(1), ID(9), "x'; DROP TABLE documents;--", '']) expect(await code(s.service.convertToPdfa(OTHER, id, { level: '1b' }))).toBe('NOT_FOUND');
    expect(await code(s.service.convertToPdfa(ADMIN, ID(1), { level: '1b' }))).toBe('FORBIDDEN');
    expect(s.ops.rows).toHaveLength(0);
  });
  it('gives the first answer for a repeated key and refuses a closed tenant', async () => {
    const s = await build();
    await s.make(T1, 1);
    const a = await s.service.convertToPdfa(TA, ID(1), { level: '3b' }, 'k');
    expect(await s.service.convertToPdfa(TA, ID(1), { level: '3b' }, 'k')).toEqual(a);
    expect(s.ops.rows).toHaveLength(1);
    const closed = await build('removed');
    expect(await code(closed.service.convertToPdfa(TA, ID(1), { level: '3b' }))).toBe('TRANSITION_REFUSED');
  });
});
