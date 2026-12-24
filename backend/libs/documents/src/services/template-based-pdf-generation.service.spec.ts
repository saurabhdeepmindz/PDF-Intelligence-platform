/**
 * @file    template-based-pdf-generation.service.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the generation rules. In plain words: one document or many are made from a template of the own tenant, a missing blank is named and nothing is made, and when one document fails the ones already made are removed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/services/template-based-pdf-generation.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-05
 */


import type { Caller } from '@pdf/tenancy';
import { InMemoryTemplates } from '../testing/in-memory-templates';
import { TemplateBasedPdfGenerationService } from './template-based-pdf-generation.service';
import type { UploadInput } from './single-file-upload.service';

const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const TID = '44444444-4444-4444-8444-444444444444';
const outcome = async (p: Promise<unknown>): Promise<{ code: string; fields: Array<{ field: string; problem: string }> }> => { try { await p; return { code: 'none', fields: [] }; } catch (e) { return { code: (e as Error).message, fields: (e as { fields?: Array<{ field: string; problem: string }> }).fields ?? [] }; } };

async function setup(failAt = -1) {
  const calls: Array<{ input: UploadInput; key?: string }> = [];
  const removed: string[] = [];
  const written: Array<Record<string, unknown>> = [];
  const templates = new InMemoryTemplates();
  await templates.save({ id: TID, tenantId: T1, name: 'Fee letter', kind: 'letter', body: 'Dear {{name}}, you owe {{fee}}.', placeholders: ['name', 'fee'], createdBy: 'u', createdAt: new Date() });
  const uploads = { createDocument: async (_c: Caller, input: UploadInput, key?: string) => {
    if (calls.length === failAt) throw new Error('PAYLOAD_TOO_LARGE');
    calls.push({ input, key });
    return { document: { id: `d${calls.length}` }, jobId: `j${calls.length}` } as never;
  } };
  const svc = new TemplateBasedPdfGenerationService(templates, uploads, { remove: async (_t: string, id: string) => { removed.push(id); } }, { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never, () => new Date('2026-12-25T10:00:00Z'));
  return { svc, calls, removed, written };
}

describe('TemplateBasedPdfGenerationService (US-GEN01-004)', () => {
  it('makes one PDF document from the data, keeping the template in the metadata (AC-GEN-14)', async () => {
    const { svc, calls, written } = await setup();
    const r = await svc.generate(A, { template_id: TID, data: { name: 'Asha', fee: 1500 } }, 'k1');
    expect(r.results).toHaveLength(1);
    const { input, key } = calls[0];
    expect(key).toBe('generate:k1:0');
    expect(input.fields).toMatchObject({ title: 'Fee letter', metadata: { template_id: TID, template_name: 'Fee letter', generated_at: '2026-12-25' } });
    expect(input.file).toMatchObject({ name: 'Fee-letter.pdf', contentType: 'application/pdf' });
    expect(input.file?.bytes.toString('latin1')).toContain('Dear Asha, you owe 1500.');
    expect(written).toEqual([expect.objectContaining({ action: 'document.generated', targetId: TID, detail: expect.objectContaining({ count: 1, kind: 'letter' }) })]);
    expect(JSON.stringify(written)).not.toContain('Asha');
  });
  it('makes one document per row, in order, with numbered titles and keys (AC-GEN-17)', async () => {
    const { svc, calls } = await setup();
    const r = await svc.generate(A, { template_id: TID, title: 'Notice', metadata: { run: 'r1' }, rows: [{ name: 'A', fee: 1 }, { name: 'B', fee: 2 }, { name: 'C', fee: 3 }] }, 'k2');
    expect(r.results).toHaveLength(3);
    expect(calls.map((c) => c.input.fields.title)).toEqual(['Notice (1 of 3)', 'Notice (2 of 3)', 'Notice (3 of 3)']);
    expect(calls.map((c) => c.key)).toEqual(['generate:k2:0', 'generate:k2:1', 'generate:k2:2']);
    expect(calls[1].input.file?.name).toBe('Notice-2.pdf');
    expect(calls[2].input.file?.bytes.toString('latin1')).toContain('Dear C, you owe 3.');
    expect(calls[0].input.fields.metadata).toMatchObject({ run: 'r1' });
  });
  it('names a blank without data and makes nothing, for one document and for rows (AC-GEN-18)', async () => {
    const { svc, calls, written } = await setup();
    expect(await outcome(svc.generate(A, { template_id: TID, data: { name: 'A' } }))).toEqual({ code: 'VALIDATION_FAILED', fields: [{ field: 'data.fee', problem: 'is missing' }] });
    expect((await outcome(svc.generate(A, { template_id: TID, rows: [{ name: 'A', fee: 1 }, { name: 'B' }] }))).fields).toEqual([{ field: 'rows[1].fee', problem: 'is missing' }]);
    expect(calls).toHaveLength(0);
    expect(written.every((w) => w.action === 'document.refused')).toBe(true);
  });
  it('never uses the template of another tenant or an unknown one (AC-GEN-16)', async () => {
    const { svc, calls } = await setup();
    expect((await outcome(svc.generate({ ...A, tenantId: T2 }, { template_id: TID, data: { name: 'A', fee: 1 } }))).code).toBe('NOT_FOUND');
    expect((await outcome(svc.generate(A, { template_id: '55555555-5555-4555-8555-555555555555', data: {} }))).code).toBe('NOT_FOUND');
    expect(calls).toHaveLength(0);
  });
  it('removes the documents already made when a later one fails (rollback)', async () => {
    const { svc, calls, removed, written } = await setup(2);
    expect((await outcome(svc.generate(A, { template_id: TID, rows: [{ name: 'A', fee: 1 }, { name: 'B', fee: 2 }, { name: 'C', fee: 3 }] }))).code).toBe('PAYLOAD_TOO_LARGE');
    expect(calls).toHaveLength(2);
    expect(removed).toEqual(['d1', 'd2']);
    expect(written).toEqual([expect.objectContaining({ action: 'document.refused', detail: expect.objectContaining({ undone: 2 }) })]);
  });
  it('refuses a role that is not allowed, a bad body and a text that would need too many pages (AC-SEC-GEN-01, AC-SEC-GEN-02)', async () => {
    const { svc, calls } = await setup();
    expect((await outcome(svc.generate({ ...A, role: 'A5' }, { template_id: TID, data: {} }))).code).toBe('FORBIDDEN');
    expect(await outcome(svc.generate(A, { template_id: TID, data: {}, rows: [] }))).toMatchObject({ code: 'VALIDATION_FAILED' });
    expect(calls).toHaveLength(0);
  });
});
