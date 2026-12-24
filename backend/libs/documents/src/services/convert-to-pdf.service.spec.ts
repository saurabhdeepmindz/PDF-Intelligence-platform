/**
 * @file    convert-to-pdf.service.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the conversion rules. In plain words: a converted file goes to the upload as a PDF with the original name and the date of conversion kept, and a refused file never reaches the upload.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/services/convert-to-pdf.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-05
 */


import type { Caller } from '@pdf/tenancy';
import { docx, png } from '../testing/office-fixtures';
import { ConvertToPdfService } from './convert-to-pdf.service';
import type { UploadInput } from './single-file-upload.service';

const T1 = '22222222-2222-4222-8222-222222222222';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const NOW = new Date('2026-12-24T10:00:00Z');
const outcome = async (p: Promise<unknown>): Promise<{ code: string; fields: Array<{ field: string; problem: string }> }> => { try { await p; return { code: 'none', fields: [] }; } catch (e) { return { code: (e as Error).message, fields: (e as { fields?: Array<{ field: string; problem: string }> }).fields ?? [] }; } };

function setup() {
  const calls: Array<{ input: UploadInput; key?: string }> = [];
  const written: Array<Record<string, unknown>> = [];
  const uploads = { createDocument: async (_c: Caller, input: UploadInput, key?: string) => { calls.push({ input, key }); return { document: { id: 'd1' }, jobId: 'j1' } as never; } };
  const svc = new ConvertToPdfService(uploads, { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never, () => NOW);
  return { svc, calls, written };
}
const file = (name: string, bytes: Buffer) => ({ name, contentType: 'application/octet-stream', bytes });

describe('ConvertToPdfService (US-GEN01-003)', () => {
  it('hands a PDF to the upload with the original name and the date of conversion kept (AC-GEN-10, AC-GEN-11, AC-GEN-13)', async () => {
    const { svc, calls, written } = setup();
    const r = await svc.convert(A, { fields: { description: 'd' }, file: file('C:\\docs\\Fee policy.docx', docx(['Hello'])) }, 'k1');
    expect(r).toMatchObject({ convertedFrom: 'Fee policy.docx', format: 'DOCX', pages: 1 });
    expect(calls).toHaveLength(1);
    const { input, key } = calls[0];
    expect(key).toBe('convert:k1');
    expect(input.file).toMatchObject({ name: 'Fee policy.pdf', contentType: 'application/pdf' });
    expect(input.file?.bytes.subarray(0, 5).toString()).toBe('%PDF-');
    expect(input.fields).toMatchObject({ title: 'Fee policy', description: 'd', metadata: { converted_from: 'Fee policy.docx', converted_at: '2026-12-24' } });
    expect(written).toEqual([expect.objectContaining({ action: 'document.converted', result: 'success', detail: expect.objectContaining({ format: 'DOCX', pages: 1 }) })]);
    expect(JSON.stringify(written)).not.toContain('Fee policy');
  });
  it('keeps the title and the metadata the caller gave and adds its own keys', async () => {
    const { svc, calls } = setup();
    await svc.convert(A, { fields: { title: 'Mine', metadata: { case: 'A1' } }, file: file('p.png', png(4, 4)) });
    expect(calls[0].key).toBeUndefined();
    expect(calls[0].input.fields).toMatchObject({ title: 'Mine', metadata: { case: 'A1', converted_from: 'p.png', converted_at: '2026-12-24' } });
  });
  it('leaves metadata that is not an object for the upload to refuse', async () => {
    const { svc, calls } = setup();
    await svc.convert(A, { fields: { metadata: ['x'] }, file: file('p.png', png(4, 4)) });
    expect(calls[0].input.fields.metadata).toEqual(['x']);
  });
  it('refuses a format it does not know with the reason, writes the refusal and calls no upload (AC-GEN-12)', async () => {
    const { svc, calls, written } = setup();
    const o = await outcome(svc.convert(A, { fields: {}, file: file('notes.txt', Buffer.from('plain')) }));
    expect(o.code).toBe('VALIDATION_FAILED');
    expect(o.fields[0].field).toBe('file');
    expect(o.fields[0].problem).toMatch(/format TXT.*DOCX, XLSX, PPTX, HTML, PNG, JPEG/);
    expect(calls).toHaveLength(0);
    expect(written).toEqual([expect.objectContaining({ action: 'document.refused', detail: { code: 'VALIDATION_FAILED', fields: ['file'], operation: 'convert' } })]);
  });
  it('refuses no file, an empty file and a file over the limit', async () => {
    const { svc, calls } = setup();
    expect((await outcome(svc.convert(A, { fields: {} }))).fields[0]).toEqual({ field: 'file', problem: 'is required' });
    expect((await outcome(svc.convert(A, { fields: {}, file: file('a.docx', Buffer.alloc(0)) }))).fields[0].problem).toBe('is empty');
    expect((await outcome(svc.convert(A, { fields: {}, file: file('a.docx', Buffer.alloc(25 * 1024 * 1024 + 1)) }))).code).toBe('PAYLOAD_TOO_LARGE');
    expect(calls).toHaveLength(0);
  });
  it('refuses a caller without the right role before it opens the file (AC-SEC-GEN-01)', async () => {
    const { svc, calls, written } = setup();
    expect((await outcome(svc.convert({ ...A, role: 'A5' }, { fields: {}, file: file('p.png', png(4, 4)) }))).code).toBe('FORBIDDEN');
    expect(calls).toHaveLength(0);
    expect(written).toEqual([expect.objectContaining({ action: 'document.refused', detail: { code: 'FORBIDDEN' } })]);
  });
  it('does not write a conversion entry when the upload refuses', async () => {
    const written: unknown[] = [];
    const svc = new ConvertToPdfService({ createDocument: async () => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'title', problem: 'is too long' }] }); } }, { write: async (e: unknown) => { written.push(e); } } as never, () => NOW);
    expect((await outcome(svc.convert(A, { fields: { title: 'x' }, file: file('p.png', png(4, 4)) }))).fields[0].field).toBe('title');
    expect(written).toHaveLength(0);
  });
});
