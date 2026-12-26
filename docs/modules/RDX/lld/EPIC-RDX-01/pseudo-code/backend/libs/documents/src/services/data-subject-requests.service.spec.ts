/**
 * @file    data-subject-requests.service.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the data-subject requests. In plain words: a value is looked for in the documents of the own tenant only; a correction or an erasure makes a new version of each document concerned; the record never holds the value.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/data-subject-requests.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-006
 * @ac       AC-RDX-24, AC-RDX-25, AC-RDX-26, AC-RDX-27, AC-RDX-28, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-53, API-DOC-54, API-DOC-55
 * @subtask  ST-RDX01-006-BE-01
 */


import type { Caller } from '@pdf/tenancy';
import { MAX_DOCUMENTS } from '../redaction/subject-request-model';
import { InMemorySubjectRequests } from '../testing/in-memory-subject-requests';
import { DataSubjectRequestsService } from './data-subject-requests.service';

const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const EMAIL = 'asha.kumar@school.example.org';
const id = (n: number): string => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const outcome = async (p: Promise<unknown>): Promise<{ code: string; fields: string[] }> => { try { await p; return { code: 'none', fields: [] }; } catch (e) { return { code: (e as Error).message, fields: ((e as { fields?: Array<{ field: string }> }).fields ?? []).map((f) => f.field) }; } };

interface Doc { n: number; tenant?: string; status?: string; text: string; purpose?: string }
function setup(docs: Doc[], failAt?: number) {
  const rows = docs.map((d) => ({ id: id(d.n), tenantId: d.tenant ?? T1, title: `Doc ${d.n}`, originalName: `doc${d.n}.pdf`, status: d.status ?? 'Completed', metadata: d.purpose ? { purpose: d.purpose } : {}, version: 1 } as never));
  const texts = new Map(docs.map((d) => [id(d.n), d.text]));
  const added: Array<{ id: string; name: string; bytes: Buffer }> = [];
  const written: Array<Record<string, unknown>> = [];
  const requests = new InMemorySubjectRequests();
  let now = 1000;
  const svc = new DataSubjectRequestsService(
    { list: async (t: string, cursor: string | undefined, limit: number) => { const all = (rows as Array<{ tenantId: string }>).filter((r) => r.tenantId === t); const from = cursor ? Number(cursor) : 0; return { items: all.slice(from, from + limit) as never, ...(from + limit < all.length ? { nextCursor: String(from + limit) } : {}) }; } },
    { getContentStructure: async (_c: Caller, p: unknown) => ({ document: { document: { version: 1 }, sections: [{ heading: null, blocks: [{ blockId: 'b1', page: 1, text: texts.get((p as { document_id: string }).document_id) ?? '' }] }] } }) as never },
    { addVersion: async (_c: Caller, docId: string, file: { name: string; bytes: Buffer }) => { if (failAt !== undefined && added.length === failAt) throw new Error('the store is down'); added.push({ id: docId, name: file.name, bytes: file.bytes }); return { version: 2 }; } },
    requests, { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never, () => new Date(1800000000000 + (now += 1000)));
  return { svc, added, written, requests };
}
const D = (n: number, text: string, more: Partial<Doc> = {}): Doc => ({ n, text, ...more });

describe('DataSubjectRequestsService (US-RDX01-006)', () => {
  it('finds where a value is held and changes nothing for an access (AC-RDX-24, AC-RDX-27)', async () => {
    const { svc, added, requests } = setup([D(1, `Mail ${EMAIL} or ${EMAIL.toUpperCase()}.`), D(2, 'Nothing here.'), D(3, `Also ${EMAIL}`)]);
    const r = await svc.create(A, { kind: 'access', identifier: EMAIL, reference: 'Ticket 7' });
    expect(r).toMatchObject({ kind: 'access', status: 'completed', reference: 'Ticket 7', documentsScanned: 3, documentsMatched: 2, occurrences: 3, versionsMade: 0, truncated: false, failure: null, identifierLength: EMAIL.length });
    expect(r.results.map((x) => [x.documentId, x.occurrences, x.pages, x.newVersion])).toEqual([[id(1), 2, [1], null], [id(3), 1, [1], null]]);
    expect(added).toHaveLength(0);
    expect(r.dueAt.getTime() - r.receivedAt.getTime()).toBe(30 * 86400000);
    expect(r.completedAt && r.completedAt > r.receivedAt).toBe(true);
    expect(JSON.stringify(requests.rows)).not.toContain(EMAIL);
  });
  it('writes a new version without the value for an erasure and with the new value for a correction (AC-RDX-28)', async () => {
    const e = setup([D(1, `Mail ${EMAIL} please.`)]);
    const r = await e.svc.create(A, { kind: 'erasure', identifier: EMAIL });
    expect(r).toMatchObject({ status: 'completed', versionsMade: 1 });
    expect(r.results[0].newVersion).toBe(2);
    expect(e.added[0].name).toBe('erased-doc1.pdf');
    expect(e.added[0].bytes.toString('latin1')).toContain('Mail [ERASED] please.');
    expect(e.added[0].bytes.toString('latin1')).not.toContain('asha');
    const c = setup([D(1, `Mail ${EMAIL} please.`)]);
    await c.svc.create(A, { kind: 'correction', identifier: EMAIL, replacement: 'asha.k@school.example.org' });
    expect(c.added[0].name).toBe('corrected-doc1.pdf');
    expect(c.added[0].bytes.toString('latin1')).toContain('Mail asha.k@school.example.org please.');
    expect(c.added[0].bytes.toString('latin1')).not.toContain(EMAIL);
  });
  it('looks only at the documents of the own tenant, that can be used, and of the purpose named (AC-RDX-25)', async () => {
    const t = setup([D(1, `a ${EMAIL}`, { purpose: 'admissions' }), D(2, `b ${EMAIL}`, { purpose: 'payroll' }), D(3, `c ${EMAIL}`, { tenant: T2 }), D(4, `d ${EMAIL}`, { status: 'Failed' }), D(5, `e ${EMAIL}`)]);
    expect((await t.svc.create(A, { kind: 'access', identifier: EMAIL })).results.map((x) => x.documentId)).toEqual([id(1), id(2), id(5)]);
    const p = await t.svc.create(A, { kind: 'access', identifier: EMAIL, purpose: 'admissions' });
    expect(p).toMatchObject({ purpose: 'admissions', documentsScanned: 1 });
    expect(p.results.map((x) => x.documentId)).toEqual([id(1)]);
  });
  it('says so when it stopped part way, and when more documents exist than one request reads (AC-RDX-27)', async () => {
    const stopped = setup([D(1, `a ${EMAIL}`), D(2, `b ${EMAIL}`)], 1);
    const r = await stopped.svc.create(A, { kind: 'erasure', identifier: EMAIL });
    expect(r).toMatchObject({ status: 'partial', versionsMade: 1, documentsMatched: 1 });
    expect(r.failure).toContain('the store is down');
    const many = setup(Array.from({ length: MAX_DOCUMENTS + 5 }, (_, i) => D(i + 1, 'plain')));
    const m = await many.svc.create(A, { kind: 'access', identifier: EMAIL });
    expect(m).toMatchObject({ status: 'partial', truncated: true, documentsScanned: MAX_DOCUMENTS });
  });
  it('lists and reads only the requests of the own tenant, and records numbers only (AC-RDX-27, AC-SEC-RDX-04)', async () => {
    const t = setup([D(1, `a ${EMAIL}`)]);
    const r = await t.svc.create(A, { kind: 'access', identifier: EMAIL });
    await t.svc.create({ ...A, tenantId: T2 }, { kind: 'access', identifier: EMAIL });
    expect((await t.svc.list(A)).map((x) => x.id)).toEqual([r.id]);
    expect((await t.svc.read(A, { request_id: r.id })).id).toBe(r.id);
    expect((await outcome(t.svc.read({ ...A, tenantId: T2 }, { request_id: r.id }))).code).toBe('NOT_FOUND');
    expect((await outcome(t.svc.read(A, { request_id: 'nope' }))).code).toBe('NOT_FOUND');
    expect(t.written.find((w) => w.action === 'data_subject_request.access')).toMatchObject({ targetId: r.id, detail: { documents: 1, occurrences: 1, versions: 0 } });
    expect(JSON.stringify(t.written)).not.toContain(EMAIL);
  });
  it('refuses a bad request and a role without the right (AC-SEC-RDX-01, AC-SEC-RDX-02)', async () => {
    const t = setup([D(1, 'x')]);
    expect(await outcome(t.svc.create(A, { kind: 'delete', identifier: 'abcdef' }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['kind'] });
    expect((await outcome(t.svc.create({ ...A, role: 'A6' }, { kind: 'access', identifier: 'abcdef' }))).code).toBe('FORBIDDEN');
    expect((await outcome(t.svc.list({ ...A, role: 'A6' }))).code).toBe('FORBIDDEN');
    expect(t.written.filter((w) => w.action === 'data_subject_request.refused')).toHaveLength(1);
  });
});
