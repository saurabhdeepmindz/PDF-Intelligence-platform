/**
 * @file    pii-sensitive-data-detection.service.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the rules of the detection. In plain words: the finds are kept for the own tenant with place, confidence and a hidden preview; the data found is never kept or recorded; another tenant, a wrong type and a document that cannot be used are refused and recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/pii-sensitive-data-detection.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-05
 */


import type { Caller } from '@pdf/tenancy';
import { InMemoryRedactionTypes, InMemoryRedactions } from '../testing/in-memory-redactions';
import { PiiSensitiveDataDetectionService } from './pii-sensitive-data-detection.service';

const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const DOC = '44444444-4444-4444-8444-444444444444';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const outcome = async (p: Promise<unknown>): Promise<{ code: string; fields: string[] }> => { try { await p; return { code: 'none', fields: [] }; } catch (e) { return { code: (e as Error).message, fields: ((e as { fields?: Array<{ field: string }> }).fields ?? []).map((f) => f.field) }; } };
const block = (blockId: string, page: number, text: string) => ({ blockId, type: 'paragraph', text, page });

function setup(status = 'Completed') {
  const written: Array<Record<string, unknown>> = [];
  const redactions = new InMemoryRedactions();
  const types = new InMemoryRedactionTypes();
  const sections = [{ heading: null, blocks: [block('b1', 1, 'Mail asha@example.org about ABCPE1234F.'), block('b2', 2, 'Phone 9876543210 and student ST-2026-AB.'), block('b3', 2, '   ')] }];
  const structure = { getContentStructure: async () => ({ document: { document: { id: DOC, version: 3, title: 't', pageCount: 2 }, sections } }) } as never;
  const docs = { find: async (tenantId: string, id: string) => (id === DOC && tenantId === T1 ? { id: DOC, tenantId: T1, status } : undefined) } as never;
  const svc = new PiiSensitiveDataDetectionService(docs, structure, redactions, types, { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never, () => new Date('2026-12-25T10:00:00Z'));
  return { svc, redactions, types, written };
}

describe('PiiSensitiveDataDetectionService (US-RDX01-001)', () => {
  it('keeps the finds with their place, confidence and a hidden preview, and records numbers only (AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-SEC-RDX-04)', async () => {
    const { svc, redactions, written } = setup();
    const r = await svc.create(A, { document_id: DOC }, undefined);
    expect(r).toMatchObject({ tenantId: T1, documentId: DOC, version: 3, status: 'proposed', itemCount: 3, truncated: false, createdBy: 'user-a' });
    expect(r.items.map((i) => [i.type, i.page, i.blockId, i.start, i.end, i.level, i.decision])).toEqual([['email', 1, 'b1', 5, 21, 'high', 'proposed'], ['pan', 1, 'b1', 28, 38, 'high', 'proposed'], ['phone', 2, 'b2', 6, 16, 'medium', 'proposed']]);
    expect(r.items.map((i) => i.preview)).toEqual(['**************rg', '********4F', '********10']);
    expect(redactions.rows).toHaveLength(1);
    const text = JSON.stringify([r, written]);
    expect(text).not.toContain('asha@example.org');
    expect(text).not.toContain('9876543210');
    expect(written).toEqual([expect.objectContaining({ action: 'redaction.proposed', tenantId: T1, targetId: DOC, detail: { redaction_id: r.id, version: 3, items: 3, flagged: 1, types: 3, truncated: false } })]);
  });
  it('marks the doubtful finds for review and drops the ones below the wanted confidence (AC-RDX-03)', async () => {
    const { svc } = setup();
    const r = await svc.create(A, { document_id: DOC }, { min_confidence: 0.8 });
    expect(r.items.map((i) => i.type)).toEqual(['email', 'pan']);
    expect(r.flagged).toBe(0);
    expect((await svc.create(A, { document_id: DOC }, { types: ['phone'] })).items.map((i) => [i.type, i.needsReview])).toEqual([['phone', true]]);
  });
  it('looks for the types a tenant added, and only of its own tenant (AC-RDX-04, AC-RDX-05)', async () => {
    const { svc, types } = setup();
    await types.save({ id: 'x1', tenantId: T1, name: 'student_no', label: 'Student number', mask: 'ST-9999-AA', createdBy: 'u', createdAt: new Date() });
    await types.save({ id: 'x2', tenantId: T2, name: 'other_no', label: 'Other', mask: 'PHONE 9', createdBy: 'u', createdAt: new Date() });
    expect((await svc.create(A, { document_id: DOC }, { types: ['student_no'] })).items.map((i) => [i.type, i.preview])).toEqual([['student_no', '********AB']]);
    expect(await outcome(svc.create(A, { document_id: DOC }, { types: ['other_no'] }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['types[0]'] });
  });
  it('reads a proposal back for the own tenant only (AC-RDX-05)', async () => {
    const { svc } = setup();
    const r = await svc.create(A, { document_id: DOC }, {});
    expect((await svc.read(A, { document_id: DOC, redaction_id: r.id })).id).toBe(r.id);
    expect((await outcome(svc.read(A, { document_id: DOC, redaction_id: '55555555-5555-4555-8555-555555555555' }))).code).toBe('NOT_FOUND');
    expect((await outcome(svc.read({ ...A, tenantId: T2 }, { document_id: DOC, redaction_id: r.id }))).code).toBe('NOT_FOUND');
    expect((await outcome(svc.read(A, { document_id: DOC, redaction_id: 'x' }))).code).toBe('NOT_FOUND');
  });
  it('refuses and records another tenant, a bad identifier, a role without the right and a document that cannot be used (AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04)', async () => {
    const { svc, written, redactions } = setup();
    expect((await outcome(svc.create({ ...A, tenantId: T2 }, { document_id: DOC }, {}))).code).toBe('NOT_FOUND');
    expect((await outcome(svc.create(A, { document_id: '../x' }, {}))).code).toBe('NOT_FOUND');
    expect((await outcome(svc.create({ ...A, role: 'A6' }, { document_id: DOC }, {}))).code).toBe('FORBIDDEN');
    expect(await outcome(svc.create(A, { document_id: DOC }, { colour: 'red', types: 'pan' }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['colour', 'types'] });
    expect(redactions.rows).toHaveLength(0);
    expect(written.map((w) => [w.action, (w.detail as { code: string }).code])).toEqual([['document.refused', 'NOT_FOUND'], ['document.refused', 'NOT_FOUND'], ['document.refused', 'VALIDATION_FAILED']]);
    const quarantined = setup('Quarantined');
    expect(await outcome(quarantined.svc.create(A, { document_id: DOC }, {}))).toEqual({ code: 'VALIDATION_FAILED', fields: ['document_id'] });
  });
});
