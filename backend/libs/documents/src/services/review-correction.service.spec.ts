/**
 * @file    review-correction.service.spec.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Tests of the correction of an extraction: the machine value is kept from the first correction on, the corrected value is marked human-verified, the change is recorded, and a stale or held review, another tenant and a bad body change nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 *
 * @story    US-REV01-008
 * @ac       AC-REV-34, AC-REV-35, AC-REV-36, AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-04
 * @contract API-REV-05
 * @subtask  ST-REV01-008-BE-05
 */



import type { ReviewNode } from '../review/draft';
import { InMemoryReviews } from '../testing/in-memory-reviews';
import { OTHER, TA, code } from '../testing/structure-fixture';
import { ReviewCorrectionService } from './review-correction.service';
import { ReviewEditingService } from './review-editing.service';

const DOC = '11111111-1111-4111-8111-111111111111';
const SECOND = { ...TA, userId: '00000000-0000-4000-8000-0000000000a2' };
const node: ReviewNode = { id: 's1', parentId: null, level: 1, order: 1, number: '1.', title: 'Fees', text: 'Late fee.', source: null, confidence: 0.9, needsReview: false, reason: null, original: { number: '1.', title: 'Fees', text: 'Late fee.' }, edited: false, removed: false };
const cell = (row: number, column: number, text: string) => ({ row, column, rowSpan: 1, columnSpan: 1, text, header: row === 1, page: 1, bbox: null, blockIds: [], merged: false });
const TABLE = { id: 't1', page: 1, pages: [1], bbox: { x: 0, y: 0, width: 1, height: 1 }, parts: [], rowCount: 2, columnCount: 2, headerRows: 1, cells: [cell(1, 1, 'Item'), cell(1, 2, 'Qty'), cell(2, 1, 'Apples'), cell(2, 2, '12')], caption: null, confidence: 0.9, needsReview: false, reason: null, continued: false, mergedCells: 0 };
const FIELD = { id: 'f1', name: 'full_name', kind: 'acroform', type: 'text', value: 'Asha Rao', values: [], checked: null, defaultValue: null, empty: false, required: false, readOnly: false, multiline: false, protectedValue: false, signed: null, maxLength: null, options: [], page: 1, bbox: null };
const SECRET = { ...FIELD, id: 'f2', name: 'pin', value: null, protectedValue: true };
const PAIR = { id: 'k1', label: 'Invoice No', value: 'INV-2041', page: 1, pattern: 'inline', bbox: { x: 0, y: 0, width: 1, height: 1 }, labelBbox: { x: 0, y: 0, width: 1, height: 1 }, confidence: 0.9, needsReview: false, reason: null, wanted: false };

async function setup() {
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } } as never;
  const mem = new InMemoryReviews();
  await mem.open({ id: DOC, tenantId: TA.tenantId, documentId: DOC, version: 1, structureVersion: null, nodes: [node], summary: { nodes: 1, flagged: 0, minConfidence: 0.9, reviewRequired: false, reason: null, threshold: 0.8 }, openedBy: TA.userId });
  const docs = { find: async (t: string, id: string) => (id === DOC && t === TA.tenantId ? ({ id: DOC, tenantId: t, title: 'C', version: 1, status: 'Completed' } as never) : undefined) };
  const source = { tables: async () => [TABLE as never], fields: async () => ({ fields: [FIELD as never, SECRET as never], pairs: [PAIR as never] }) };
  return { svc: new ReviewCorrectionService(docs, mem, source, audit, () => new Date('2026-12-24T10:00:00Z')), edit: new ReviewEditingService(docs, mem, audit, () => new Date('2026-12-24T10:00:00Z')), mem, written };
}
const P = (extraction_id: string) => ({ review_id: DOC, extraction_id });

describe('ReviewCorrectionService (US-REV01-008)', () => {
  it('corrects cells and a row of a table, marks it human-verified and keeps the machine table (AC-REV-34, AC-REV-36)', async () => {
    const { svc, mem, written } = await setup();
    const a = await svc.correct(TA, P('t1'), { base_revision: 1, cells: [{ row: 2, column: 2, text: '13' }] });
    expect(a.changed).toBe(true);
    expect(a.row).toMatchObject({ revision: 2, status: 'in_progress', claimedBy: TA.userId });
    expect(a.correction).toMatchObject({ extractionId: 't1', kind: 'table', verifiedBy: TA.userId });
    expect((a.correction.current as { cells: { text: string }[] }).cells[3].text).toBe('13');
    expect((a.correction.original as { cells: { text: string }[] }).cells[3].text).toBe('12');
    const b = await svc.correct(TA, P('t1'), { base_revision: 2, delete_rows: [2] });
    expect((b.correction.current as { rowCount: number }).rowCount).toBe(1);
    expect((b.correction.original as { rowCount: number }).rowCount).toBe(2);
    expect(mem.events.map((e) => [e.seq, e.kind, e.nodeId])).toEqual([[2, 'correct_extraction', 't1'], [3, 'correct_extraction', 't1']]);
    expect(mem.events[1].before).toMatchObject({ extraction_id: 't1', kind: 'table', value: { rowCount: 2 } });
    expect(written.map((w) => w.action)).toEqual(['review.extraction_corrected', 'review.extraction_corrected']);
    expect(JSON.stringify(written)).not.toContain('Apples');
    expect(written[1]).toMatchObject({ detail: { extraction_id: 't1', kind: 'table', rows_deleted: 1, cells_changed: 0, revision: 3 } });
  });
  it('corrects the label and value of a form field and of a pair (AC-REV-35)', async () => {
    const { svc } = await setup();
    const f = await svc.correct(TA, P('f1'), { base_revision: 1, value: 'Asha R. Rao' });
    expect(f.correction).toMatchObject({ kind: 'field', current: { label: 'full_name', value: 'Asha R. Rao' }, original: { value: 'Asha Rao' } });
    const p = await svc.correct(TA, P('k1'), { base_revision: 2, label: 'Invoice number', value: 'INV-2042' });
    expect(p.correction).toMatchObject({ kind: 'pair', current: { label: 'Invoice number', value: 'INV-2042' }, original: { label: 'Invoice No', value: 'INV-2041' } });
  });
  it('changes nothing when the correction makes no difference to a corrected value', async () => {
    const { svc, mem } = await setup();
    await svc.correct(TA, P('f1'), { base_revision: 1, value: 'X' });
    const again = await svc.correct(TA, P('f1'), { base_revision: 2, value: 'X' });
    expect(again.changed).toBe(false);
    expect(again.row.revision).toBe(2);
    expect(mem.events).toHaveLength(1);
  });
  it('does not change a protected value, and refuses an unknown extraction and one of another kind', async () => {
    const { svc } = await setup();
    expect(await code(svc.correct(TA, P('f2'), { base_revision: 1, value: 'x' }))).toBe('VALIDATION_FAILED');
    expect(await code(svc.correct(TA, P('f9'), { base_revision: 1, value: 'x' }))).toBe('EXTRACTION_NOT_FOUND');
    expect(await code(svc.correct(TA, P('t9'), { base_revision: 1, delete_rows: [1] }))).toBe('EXTRACTION_NOT_FOUND');
    expect(await code(svc.correct(TA, P('x1'), { base_revision: 1, value: 'x' }))).toBe('EXTRACTION_NOT_FOUND');
    expect(await code(svc.correct(TA, P('t1'), { base_revision: 1, value: 'x' }))).toBe('VALIDATION_FAILED');
    expect(await code(svc.correct(TA, P('t1'), { base_revision: 1, delete_rows: [5] }))).toBe('VALIDATION_FAILED');
  });
  it('refuses a stale revision, an item held by another reviewer and an approved review, and saves nothing', async () => {
    const { svc, mem, edit } = await setup();
    await edit.editNode(SECOND, { review_id: DOC, node_id: 's1' }, { base_revision: 1, title: 'Charges' });
    expect(await code(svc.correct(TA, P('f1'), { base_revision: 2, value: 'x' }))).toBe('REVIEW_CLAIMED');
    expect(await code(svc.correct(SECOND, P('f1'), { base_revision: 1, value: 'x' }))).toBe('REVIEW_CHANGED');
    mem.store.set(DOC, { ...mem.store.get(DOC)!, status: 'approved' });
    expect(await code(svc.correct(SECOND, P('f1'), { base_revision: 2, value: 'x' }))).toBe('REVIEW_CLOSED');
    expect(mem.fixes.size).toBe(0);
  });
  it('keeps the other tenant out and refuses a role without access (AC-SEC-REV-01)', async () => {
    const { svc, mem } = await setup();
    expect(await code(svc.correct(OTHER, P('f1'), { base_revision: 1, value: 'x' }))).toBe('NOT_FOUND');
    expect(await code(svc.correct({ ...TA, role: 'A9' }, P('f1'), { base_revision: 1, value: 'x' }))).toBe('FORBIDDEN');
    expect(mem.fixes.size).toBe(0);
  });
  it('starts the approval levels again when the review had one (the content changed)', async () => {
    const { svc, mem } = await setup();
    mem.store.set(DOC, { ...mem.store.get(DOC)!, approvalLevel: 1, status: 'in_progress' });
    const a = await svc.correct(TA, P('f1'), { base_revision: 1, value: 'x' });
    expect(a.row.approvalLevel).toBe(0);
  });
});
