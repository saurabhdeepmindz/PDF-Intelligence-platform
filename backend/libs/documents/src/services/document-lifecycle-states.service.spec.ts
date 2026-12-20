/**
 * @file    document-lifecycle-states.service.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of the document lifecycle. In plain words: a new document is a Draft, moves follow the allowed moves and roles, a refused move gives a reason and changes nothing, every change is recorded, a tenant can change its moves, deleting hides the document, and another tenant, the platform administrator and a closed tenant are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-007
 * @ac       AC-DOC-19, AC-DOC-20, AC-DOC-21, AC-DOC-22, AC-DOC-23, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-09
 * @subtask  ST-DOC01-007-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { DEFAULT_MOVE_ROLES, DEFAULT_TRANSITIONS, LIFECYCLE_STATES, decideMove } from '../policies/document-lifecycle-states.policy';
import { InMemoryDocuments } from '../testing/in-memory-documents';
import { InMemoryLifecycle } from '../testing/in-memory-lifecycle';
import { DocumentLifecycleStatesService } from './document-lifecycle-states.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, role: 'A4' };
const EDITOR = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: T1, role: 'A1' };
const OTHER = { userId: '00000000-0000-4000-8000-0000000000b1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const DOC = '00000000-0000-4000-8000-0000000000d1';
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));

async function build(status = 'active', settings?: { of: () => Promise<{ transitions: typeof DEFAULT_TRANSITIONS; roles: typeof DEFAULT_MOVE_ROLES }> }) {
  const docs = new InMemoryDocuments();
  const life = new InMemoryLifecycle(docs);
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } };
  await docs.save({ id: DOC, tenantId: T1, title: 'D', tags: [], metadata: {}, profile: 'extract_and_structure', originalName: 'a.pdf', contentType: 'application/pdf', sizeBytes: 5, contentHash: 'h0', storageKey: 'k0', createdBy: TA.userId });
  const service = new DocumentLifecycleStatesService(life, { statusOf: async () => status }, new RequestValidator(), audit, settings);
  return { docs, life, written, service };
}

describe('document lifecycle states (AC-DOC-19 to AC-DOC-23)', () => {
  it('starts every document as a Draft and walks it along the allowed moves, recording each change', async () => {
    const s = await build();
    expect((await s.life.find(T1, DOC))?.state).toBe('Draft');
    await s.service.moveState(EDITOR, DOC, { state: 'In Review', comment: 'ready for the reviewer' });
    await s.service.moveState(TA, DOC, { state: 'Approved' });
    await s.service.moveState(TA, DOC, { state: 'Published', comment: 'go live' });
    const h = await s.service.history(TA, DOC);
    expect(h.map((e) => `${e.from}>${e.to}`)).toEqual(['Draft>In Review', 'In Review>Approved', 'Approved>Published']);
    expect(h[0]).toMatchObject({ actorId: EDITOR.userId, comment: 'ready for the reviewer' });
    expect(h[1].comment).toBeUndefined();
    expect(h.every((e) => e.at instanceof Date)).toBe(true);
    expect(s.written.filter((w) => w.action === 'document.lifecycle_changed')).toHaveLength(3);
  });

  it('refuses a move that is not allowed with a clear reason and changes nothing', async () => {
    const s = await build();
    const err = await s.service.moveState(TA, DOC, { state: 'Published' }).catch((e: Error & { reason?: string }) => e);
    expect(err).toMatchObject({ message: 'TRANSITION_REFUSED', reason: 'A document that is Draft cannot be moved to Published.' });
    expect((await s.life.find(T1, DOC))?.state).toBe('Draft');
    expect(s.life.events).toHaveLength(0);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', result: 'refused', detail: { code: 'TRANSITION_REFUSED', operation: 'lifecycle_move', reason: 'A document that is Draft cannot be moved to Published.' } });
  });

  it('limits each move to the roles the tenant permits', async () => {
    const s = await build();
    await s.service.moveState(EDITOR, DOC, { state: 'In Review' });
    expect(await code(s.service.moveState(EDITOR, DOC, { state: 'Approved' }))).toBe('FORBIDDEN');
    expect((await s.life.find(T1, DOC))?.state).toBe('In Review');
    expect(await code(s.service.moveState(TA, DOC, { state: 'Approved' }))).toBe('OK');
  });

  it('lets a tenant change its moves and roles', async () => {
    const own = { transitions: { ...DEFAULT_TRANSITIONS, Draft: ['Approved', 'Deleted'] as never }, roles: { ...DEFAULT_MOVE_ROLES, Approved: ['A1'] } };
    const s = await build('active', { of: async () => own });
    expect(await code(s.service.moveState(EDITOR, DOC, { state: 'In Review' }))).toBe('TRANSITION_REFUSED');
    expect(await code(s.service.moveState(TA, DOC, { state: 'Approved' }))).toBe('FORBIDDEN');
    expect(await code(s.service.moveState(EDITOR, DOC, { state: 'Approved' }))).toBe('OK');
  });

  it('deleting is the move to Deleted: the document disappears from reads and the change is recorded', async () => {
    const s = await build();
    await s.service.deleteDocument(EDITOR, { document_id: DOC });
    expect(await s.docs.find(T1, DOC)).toBeUndefined();
    expect(s.life.events).toEqual([expect.objectContaining({ documentId: DOC, from: 'Draft', to: 'Deleted', actorId: EDITOR.userId })]);
    expect(s.written.at(-1)).toMatchObject({ action: 'document.deleted', result: 'success', targetId: DOC, detail: { from: 'Draft', to: 'Deleted' } });
    expect(await code(s.service.deleteDocument(EDITOR, { document_id: DOC }))).toBe('NOT_FOUND');
  });

  it('a deleted document has no way out in the platform rules', () => {
    expect(DEFAULT_TRANSITIONS.Deleted).toEqual([]);
    for (const from of LIFECYCLE_STATES) for (const to of DEFAULT_TRANSITIONS[from]) expect(LIFECYCLE_STATES).toContain(to);
    expect(decideMove('Deleted', 'Draft', DEFAULT_TRANSITIONS, DEFAULT_MOVE_ROLES, 'A4')).toMatchObject({ ok: false, code: 'TRANSITION_REFUSED' });
  });

  it('another tenant sees and changes nothing', async () => {
    const s = await build();
    expect(await code(s.service.deleteDocument(OTHER, { document_id: DOC }))).toBe('NOT_FOUND');
    expect(await code(s.service.moveState(OTHER, DOC, { state: 'In Review' }))).toBe('NOT_FOUND');
    expect(await code(s.service.history(OTHER, DOC))).toBe('NOT_FOUND');
    expect(await s.docs.find(T1, DOC)).toBeDefined();
    expect(s.life.events).toHaveLength(0);
  });

  it('refuses the platform administrator and a closed tenant', async () => {
    const s = await build();
    expect(await code(s.service.deleteDocument(ADMIN, { document_id: DOC }))).toBe('FORBIDDEN');
    expect(await code((await build('deleting')).service.deleteDocument(TA, { document_id: DOC }))).toBe('TRANSITION_REFUSED');
    expect(await s.docs.find(T1, DOC)).toBeDefined();
  });

  it('checks the identifier, the state and the comment, and names the field', async () => {
    const s = await build();
    expect(await fieldsOf(s.service.deleteDocument(TA, { document_id: 'not-an-id' }))).toEqual(['document_id']);
    expect(await fieldsOf(s.service.deleteDocument(TA, { document_id: `${DOC};drop` }))).toEqual(['document_id']);
    expect(await fieldsOf(s.service.moveState(TA, DOC, { state: 'Finished' }))).toEqual(['state']);
    expect(await fieldsOf(s.service.moveState(TA, DOC, { state: 'In Review', comment: 'x'.repeat(501) }))).toEqual(['comment']);
    expect(await fieldsOf(s.service.moveState(TA, DOC, { state: 'In Review', extra: 1 }))).toEqual(['extra']);
    expect(s.life.events).toHaveLength(0);
  });

  it('refuses a move when the state changed under it (CONFLICT)', async () => {
    const s = await build();
    expect(await code(s.life.move(T1, DOC, 'In Review', 'Approved', TA.userId))).toBe('CONFLICT');
  });
});
