/**
 * @file    redaction.service.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the rules of the redaction. In plain words: finds are added, decided and applied for the own tenant only; a rejected find stays; a suggested find is taken out only after approval unless the tenant requires no review; the new version holds none of the text taken out; a proposal is applied once.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/redaction.service.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-002
 * @ac       AC-RDX-06, AC-RDX-07, AC-RDX-08, AC-RDX-09, AC-RDX-10, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-44, API-DOC-45, API-DOC-46
 * @subtask  ST-RDX01-002-BE-02
 */


import type { Caller } from '@pdf/tenancy';
import { InMemoryRedactions } from '../testing/in-memory-redactions';
import type { RedactionItem, RedactionRow } from '../repositories/redactions';
import { RedactionService } from './redaction.service';

const T1 = '22222222-2222-4222-8222-222222222222';
const T2 = '33333333-3333-4333-8333-333333333333';
const DOC = '44444444-4444-4444-8444-444444444444';
const RED = '55555555-5555-4555-8555-555555555555';
const A: Caller = { userId: 'user-a', tenantId: T1, role: 'A4' };
const outcome = async (p: Promise<unknown>): Promise<{ code: string; fields: string[] }> => { try { await p; return { code: 'none', fields: [] }; } catch (e) { return { code: (e as Error).message, fields: ((e as { fields?: Array<{ field: string }> }).fields ?? []).map((f) => f.field) }; } };
const item = (n: number, type: string, blockId: string, start: number, end: number, decision: RedactionItem['decision'] = 'proposed'): RedactionItem => ({ id: `0000000${n}-0000-4000-8000-000000000000`, type, page: 1, blockId, start, end, confidence: 0.9, level: 'high', needsReview: false, preview: '**', decision, source: 'detected' });
const TEXT1 = 'Write to asha@example.org today.';
const TEXT2 = 'PAN ABCPE1234F and phone 9876543210.';

function setup(opts: { required?: boolean; version?: number; status?: string } = {}) {
  const written: Array<Record<string, unknown>> = [];
  const redactions = new InMemoryRedactions();
  const row: RedactionRow = { id: RED, tenantId: T1, documentId: DOC, version: 1, status: 'proposed', itemCount: 3, flagged: 0, truncated: false, createdBy: 'u', createdAt: new Date(), items: [item(1, 'email', 'b1', 9, 25), item(2, 'pan', 'b2', 4, 14), item(3, 'phone', 'b2', 25, 35)] };
  redactions.rows.push(row);
  const made: Array<{ doc: string; name: string; bytes: Buffer; key: string }> = [];
  const structure = { getContentStructure: async () => ({ document: { document: { id: DOC, version: opts.version ?? 1, title: 't', pageCount: 2 }, sections: [{ heading: null, blocks: [{ blockId: 'b1', type: 'p', text: TEXT1, page: 1 }, { blockId: 'b2', type: 'p', text: TEXT2, page: 2 }] }] } }) } as never;
  const docs = { find: async (tenantId: string, id: string) => (id === DOC && tenantId === T1 ? { id: DOC, tenantId: T1, status: opts.status ?? 'Completed', originalName: 'fees.pdf' } : undefined) } as never;
  const versions = { addVersion: async (_c: Caller, doc: string, file: { name: string; bytes: Buffer }, key: string) => { made.push({ doc, name: file.name, bytes: file.bytes, key }); return { version: 2 }; } };
  const svc = new RedactionService(docs, structure, redactions, versions, { required: async () => opts.required ?? true }, { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never, () => new Date('2026-12-25T10:00:00Z'));
  return { svc, redactions, row, made, written };
}
const P = { document_id: DOC, redaction_id: RED };

describe('RedactionService (US-RDX01-002)', () => {
  it('adds a find chosen by a person, approved at once, with who and when (AC-RDX-07, AC-RDX-10)', async () => {
    const { svc, written } = setup();
    const r = await svc.addItems(A, P, { items: [{ block_id: 'b1', start: 0, end: 5, type: 'note' }] });
    expect(r.itemCount).toBe(4);
    expect(r.items[3]).toMatchObject({ type: 'note', source: 'person', decision: 'approved', decidedBy: 'user-a', decidedAt: new Date('2026-12-25T10:00:00Z'), preview: '***te' });
    expect(written).toEqual([expect.objectContaining({ action: 'redaction.items_added', detail: { redaction_id: RED, items: 1 } })]);
    expect(await outcome(svc.addItems(A, P, { items: [{ block_id: 'b1', start: 30, end: 99 }, { block_id: 'zz', start: 0, end: 2 }] }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['items[0]', 'items[1]'] });
  });
  it('takes out only the approved finds, keeps the rejected one and makes a new version without the text (AC-RDX-06, AC-RDX-08, AC-RDX-09)', async () => {
    const { svc, row, made, written } = setup();
    await svc.decide(A, P, { decisions: [{ id: row.items[0].id, decision: 'approved' }, { id: row.items[1].id, decision: 'approved' }, { id: row.items[2].id, decision: 'rejected' }] });
    const done = await svc.apply(A, P);
    expect(done).toMatchObject({ status: 'applied', appliedVersion: 2, appliedBy: 'user-a' });
    expect(made).toHaveLength(1);
    expect(made[0]).toMatchObject({ doc: DOC, name: 'redacted-fees.pdf', key: `redaction:${RED}` });
    const text = made[0].bytes.toString('latin1');
    expect(text).toContain('[REDACTED]');
    expect(text).not.toContain('asha@example.org');
    expect(text).not.toContain('ABCPE1234F');
    expect(text).toContain('9876543210');
    expect(written.map((w) => w.action)).toEqual(['redaction.decided', 'redaction.applied']);
    expect(written[1].detail).toEqual({ redaction_id: RED, from_version: 1, to_version: 2, redacted: 2, kept: 1, pages: 2 });
    expect(JSON.stringify(written)).not.toContain('asha@example.org');
  });
  it('takes out nothing that no person approved when a review is required, and refuses to apply with nothing approved (AC-RDX-07)', async () => {
    const { svc, made, redactions } = setup();
    expect(await outcome(svc.apply(A, P))).toEqual({ code: 'VALIDATION_FAILED', fields: ['redaction_id'] });
    expect(made).toHaveLength(0);
    expect(redactions.rows[0].status).toBe('proposed');
  });
  it('takes out the proposed finds directly when the tenant requires no review, but never a rejected one (AC-RDX-08)', async () => {
    const { svc, row, made } = setup({ required: false });
    await svc.decide(A, P, { decisions: [{ id: row.items[2].id, decision: 'rejected' }] });
    await svc.apply(A, P);
    const text = made[0].bytes.toString('latin1');
    expect(text).not.toContain('asha@example.org');
    expect(text).not.toContain('ABCPE1234F');
    expect(text).toContain('9876543210');
  });
  it('decides every find at once and refuses an identifier that is no find of the proposal (AC-RDX-08)', async () => {
    const { svc } = setup();
    expect((await svc.decide(A, P, { all: 'approved' })).items.every((i) => i.decision === 'approved' && i.decidedBy === 'user-a')).toBe(true);
    expect(await outcome(svc.decide(A, P, { decisions: [{ id: '99999999-9999-4999-8999-999999999999', decision: 'approved' }] }))).toEqual({ code: 'VALIDATION_FAILED', fields: ['decisions[0].id'] });
  });
  it('applies a proposal once and gives the claim back when the new version cannot be made (AC-RDX-09)', async () => {
    const { svc, redactions, made } = setup();
    await svc.decide(A, P, { all: 'approved' });
    const failing = new RedactionService({ find: async () => ({ id: DOC, tenantId: T1, status: 'Completed', originalName: 'f.pdf' }) } as never, { getContentStructure: async () => ({ document: { document: { version: 1 }, sections: [{ heading: null, blocks: [{ blockId: 'b1', text: TEXT1, page: 1 }, { blockId: 'b2', text: TEXT2, page: 2 }] }] } }) } as never, redactions, { addVersion: async () => { throw new Error('INTERNAL'); } }, { required: async () => true }, { write: async () => undefined } as never);
    expect((await outcome(failing.apply(A, P))).code).toBe('INTERNAL');
    expect(redactions.rows[0].status).toBe('proposed');
    await svc.apply(A, P);
    expect(made).toHaveLength(1);
    expect((await outcome(svc.apply(A, P))).code).toBe('REDACTION_APPLIED');
    expect((await outcome(svc.decide(A, P, { all: 'rejected' }))).code).toBe('REDACTION_APPLIED');
    expect((await outcome(svc.addItems(A, P, { items: [{ block_id: 'b1', start: 0, end: 2 }] }))).code).toBe('REDACTION_APPLIED');
  });
  it('refuses a document that changed since the proposal, another tenant, a bad identifier, a role without the right and a document that cannot be used (AC-SEC-RDX-01)', async () => {
    const { svc, written, made } = setup({ version: 2 });
    await svc.decide(A, P, { all: 'approved' });
    expect((await outcome(svc.apply(A, P))).code).toBe('DOCUMENT_CHANGED');
    expect((await outcome(svc.apply({ ...A, tenantId: T2 }, P))).code).toBe('NOT_FOUND');
    expect((await outcome(svc.apply(A, { document_id: DOC, redaction_id: '../x' }))).code).toBe('NOT_FOUND');
    expect((await outcome(svc.apply({ ...A, role: 'A6' }, P))).code).toBe('FORBIDDEN');
    expect(made).toHaveLength(0);
    expect(written.filter((w) => w.action === 'document.refused')).toHaveLength(2);
    const q = setup({ status: 'Quarantined' });
    await q.svc.decide(A, P, { all: 'approved' });
    expect(await outcome(q.svc.apply(A, P))).toEqual({ code: 'VALIDATION_FAILED', fields: ['document_id'] });
  });
});
