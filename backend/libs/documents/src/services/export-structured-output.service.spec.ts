/**
 * @file    export-structured-output.service.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the export of structured output. In plain words: these tests prove that an export is made, kept and given back for a document of the own tenant, that documents that are not ready or belong to others are refused, and that the audit holds numbers only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/services/export-structured-output.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-05
 */


import type { Caller } from '@pdf/tenancy';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { ExportContent } from '../generation/export-model';
import { InMemoryExports } from '../testing/in-memory-exports';
import { ExportStructuredOutputService } from './export-structured-output.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const NOW = new Date('2026-12-24T10:00:00Z');
const code = async (p: Promise<unknown>): Promise<string> => { try { await p; return 'none'; } catch (e) { return (e as Error).message; } };
const fields = async (p: Promise<unknown>): Promise<string[]> => { try { await p; return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };

function setup(status = 'Completed', over: Partial<ExportContent> = {}, drafts = false) {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const blobs = new Map<string, Buffer>();
  const content: ExportContent = { documentId: DOC, title: 'Fee policy', version: 2, revision: 4, source: 'review', approved: true, nodes: [{ id: 'n1', parentId: null, level: 1, order: 1, number: '1.', title: 'Fees', text: 'SECRET-TEXT five percent', page: 1 }], ...over };
  const doc = { id: DOC, tenantId: T1, title: 'Fee policy: 2026/27', status, version: 2 } as unknown as DocumentRow;
  const mem = new InMemoryExports();
  const svc = new ExportStructuredOutputService(
    { find: async (t, id) => (t === T1 && id === DOC ? doc : undefined) },
    { of: async () => content },
    mem,
    { put: async (t, id, b) => { const k = `${t}/${id}`; blobs.set(k, b); return k; }, read: async (t, k) => { if (!k.startsWith(`${t}/`)) throw new Error('FORBIDDEN'); return blobs.get(k) as Buffer; } },
    audit, () => NOW, { allowed: async (t) => t === T1 && drafts });
  return { svc, mem, written, blobs };
}
const P = { document_id: DOC };

describe('ExportStructuredOutputService (US-GEN01-001)', () => {
  it('makes, keeps and records an export with the version it was made from (AC-GEN-01, AC-GEN-03)', async () => {
    const { svc, mem, written, blobs } = setup();
    const r = await svc.createExport(A, P, { format: 'json' });
    expect(r).toMatchObject({ documentId: DOC, format: 'json', version: 2, revision: 4, source: 'review', nodeCount: 1, contentType: 'application/json', createdBy: 'user-a', createdAt: NOW });
    expect(r.fileName).toBe('Fee-policy-2026-27-v2.json');
    expect(JSON.parse(blobs.get(r.storageKey)?.toString('utf8') ?? '').document.version).toBe(2);
    expect(mem.rows).toHaveLength(1);
    expect(written).toEqual([expect.objectContaining({ action: 'document.exported', detail: expect.objectContaining({ format: 'json', version: 2, revision: 4, nodes: 1, export_id: r.id }) })]);
    expect(JSON.stringify(written)).not.toContain('SECRET-TEXT');
    expect(JSON.stringify(written)).not.toContain('Fee-policy');
  });
  it('gives the file back, byte for byte, and records the download (AC-GEN-02)', async () => {
    const { svc, written, blobs } = setup();
    const r = await svc.createExport(A, P, { format: 'markdown' });
    const f = await svc.getExportFile(A, { ...P, export_id: r.id });
    expect(f.bytes.equals(blobs.get(r.storageKey) as Buffer)).toBe(true);
    expect(f).toMatchObject({ name: 'Fee-policy-2026-27-v2.md', contentType: 'text/markdown' });
    expect(written.map((w) => w.action)).toEqual(['document.exported', 'document.export_downloaded']);
  });
  it('refuses a document that is in quarantine, failed, not checked yet, with the reason (AC-GEN-05)', async () => {
    for (const status of ['Quarantined', 'Failed', 'Uploaded']) { const { svc, mem } = setup(status); expect(await fields(svc.createExport(A, P, { format: 'json' }))).toEqual(['document_id']); expect(mem.rows).toHaveLength(0); }
  });
  it('refuses a bad body with the field named and stores nothing (AC-SEC-GEN-02)', async () => {
    const { svc, mem } = setup();
    expect(await fields(svc.createExport(A, P, { format: 'rtf' }))).toEqual(['format']);
    expect(await fields(svc.createExport(A, P, { format: 'json', tenant_id: T2 }))).toEqual(['tenant_id']);
    expect(mem.rows).toHaveLength(0);
  });
  it('stops at the wall of the tenant, at a bad identifier and at a role without export (AC-SEC-GEN-01)', async () => {
    const { svc } = setup();
    expect(await code(svc.createExport({ ...A, tenantId: T2 }, P, { format: 'json' }))).toBe('NOT_FOUND');
    expect(await code(svc.createExport(A, { document_id: '../x' }, { format: 'json' }))).toBe('NOT_FOUND');
    expect(await code(svc.createExport({ ...A, role: 'A3' }, P, { format: 'json' }))).toBe('FORBIDDEN');
    expect(await code(svc.getExportFile({ ...A, role: 'A3' }, P))).toBe('FORBIDDEN');
  });
  it('re-assembles a clean PDF or DOCX from an approved review, numbers it, and says which version it came from (AC-GEN-19, AC-GEN-20, AC-GEN-21)', async () => {
    const { svc, mem, written, blobs } = setup();
    const a = await svc.createExport(A, P, { format: 'pdf', assemble: true });
    const b = await svc.createExport(A, P, { format: 'docx', assemble: true });
    expect([a.assemblyNo, b.assemblyNo]).toEqual([1, 2]);
    expect(a).toMatchObject({ version: 2, revision: 4, source: 'review', draft: false, contentType: 'application/pdf', fileName: 'Fee-policy-2026-27-v2-clean.pdf' });
    expect(blobs.get(a.storageKey)?.toString('latin1')).toContain('review revision 4');
    expect(blobs.get(a.storageKey)?.toString('latin1')).not.toContain('DRAFT');
    expect(mem.rows).toHaveLength(2);
    expect(written.map((w) => w.action)).toEqual(['document.assembled', 'document.assembled']);
    expect(written[0]).toMatchObject({ detail: expect.objectContaining({ assembly_no: 1, draft: false, version: 2, revision: 4 }) });
    expect(JSON.stringify(written)).not.toContain('SECRET-TEXT');
  });
  it('makes an Excel or PowerPoint file and tells the caller which parts could not be held, with the page (US-GEN01-002, AC-GEN-06, AC-GEN-08)', async () => {
    const unconverted = [{ part: 'picture', id: null, page: 1, reason: 'is not placed in the file' }, { part: 'table', id: 't1', page: 2, reason: 'was read with low confidence' }];
    const { svc, written, blobs } = setup('Completed', { unconverted });
    const x = await svc.createExport(A, P, { format: 'xlsx' });
    const p = await svc.createExport(A, P, { format: 'pptx' });
    expect(x).toMatchObject({ format: 'xlsx', contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', fileName: 'Fee-policy-2026-27-v2.xlsx', unconverted });
    expect(p).toMatchObject({ format: 'pptx', unconverted });
    expect(blobs.get(x.storageKey)?.subarray(0, 2).toString()).toBe('PK');
    expect(written.map((w) => w.action)).toEqual(['document.exported', 'document.exported']);
    expect(JSON.stringify(written)).not.toContain('low confidence');
  });
  it('keeps the original export beside it: an ordinary export is not numbered (AC-GEN-21)', async () => {
    const { svc } = setup();
    const plain = await svc.createExport(A, P, { format: 'json' });
    const clean = await svc.createExport(A, P, { format: 'pdf', assemble: true });
    expect(plain.assemblyNo).toBeNull();
    expect(clean.assemblyNo).toBe(1);
    expect(clean.id).not.toBe(plain.id);
  });
  it('refuses a review that is not approved, or no review, unless the tenant allows drafts (AC-GEN-22)', async () => {
    for (const over of [{ approved: false }, { approved: false, source: 'structure' as const, revision: null }]) {
      const { svc, mem, written } = setup('Completed', over);
      expect(await fields(svc.createExport(A, P, { format: 'pdf', assemble: true }))).toEqual(['document_id']);
      expect(mem.rows).toHaveLength(0);
      expect(written).toEqual([expect.objectContaining({ action: 'document.refused', result: 'refused' })]);
    }
  });
  it('makes a marked draft when the tenant allows drafts (AC-GEN-22)', async () => {
    const { svc, blobs, written } = setup('Completed', { approved: false }, true);
    const r = await svc.createExport(A, P, { format: 'pdf', assemble: true });
    expect(r).toMatchObject({ draft: true, assemblyNo: 1 });
    expect(blobs.get(r.storageKey)?.toString('latin1')).toContain('DRAFT - Fee policy');
    expect(written[0]).toMatchObject({ action: 'document.assembled', detail: expect.objectContaining({ draft: true }) });
  });
  it('does not give an export of another document, of another tenant, or an unknown one', async () => {
    const { svc } = setup();
    const r = await svc.createExport(A, P, { format: 'text' });
    expect(await code(svc.getExportFile(A, { ...P, export_id: '99999999-9999-4999-8999-999999999999' }))).toBe('NOT_FOUND');
    expect(await code(svc.getExportFile(A, { ...P, export_id: 'nope' }))).toBe('NOT_FOUND');
    expect(await code(svc.getExportFile({ ...A, tenantId: T2 }, { ...P, export_id: r.id }))).toBe('NOT_FOUND');
  });
});
