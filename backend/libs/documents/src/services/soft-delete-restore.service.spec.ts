/**
 * @file    soft-delete-restore.service.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of the recycle bin. In plain words: a deleted document is hidden and can be restored in its earlier state within the window, not after it, the repeat of a restore has no second effect, the bin view lists what can be restored, a clean-up removes only expired documents and never one on hold, and another tenant, the platform administrator and a closed tenant are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-009
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-10
 * @subtask  ST-DOC01-009-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { expiryCutoff, restoreDeadline, stateAfterRestore, withinWindow } from '../policies/soft-delete-restore.policy';
import { InMemoryBin } from '../testing/in-memory-bin';
import { InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { InMemoryLifecycle } from '../testing/in-memory-lifecycle';
import { InMemoryRetention } from '../testing/in-memory-retention';
import { DocumentLifecycleStatesService } from './document-lifecycle-states.service';
import { SoftDeleteRestoreService } from './soft-delete-restore.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, role: 'A4' };
const EDITOR = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: T1, role: 'A1' };
const OTHER = { userId: '00000000-0000-4000-8000-0000000000b1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const id = (n: number) => `00000000-0000-4000-8000-0000000000e${n}`;
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));

async function build(status = 'active', days = 30) {
  const clock = { now: new Date('2026-12-20T10:00:00Z') };
  const docs = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const retention = new InMemoryRetention(docs);
  const life = new InMemoryLifecycle(docs, retention.holds);
  const bin = new InMemoryBin(docs, life, retention.holds);
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } };
  const seen = new Map<string, unknown>();
  const idempotency = { intercept: async <T>(_t: string, k: string, run: () => Promise<T>): Promise<T> => { if (!seen.has(k)) seen.set(k, await run()); return seen.get(k) as T; } };
  const keys: Record<string, string> = {};
  for (const n of [1, 2, 3]) {
    keys[id(n)] = await storage.put(T1, id(n), Buffer.from(`file ${n}`));
    await docs.save({ id: id(n), tenantId: T1, title: `Doc ${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `${n}.pdf`, contentType: 'application/pdf', sizeBytes: 5, contentHash: `h${n}`, storageKey: keys[id(n)], createdBy: TA.userId });
  }
  const tenants = { statusOf: async () => status };
  const lifecycle = new DocumentLifecycleStatesService(life, tenants, new RequestValidator(), audit);
  const service = new SoftDeleteRestoreService(bin, retention, tenants, new RequestValidator(), audit, idempotency as never, { of: async () => ({ days }) }, storage, () => clock.now);
  const deleteAt = async (n: number, when: string) => { await lifecycle.deleteDocument(TA, { document_id: id(n) }); life.events.at(-1)!.at = new Date(when); };
  return { docs, storage, retention, life, written, service, lifecycle, keys, clock, deleteAt };
}

describe('restore (API-DOC-10)', () => {
  it('a deleted document is hidden, then restored in the state it had, with a record', async () => {
    const s = await build();
    await s.lifecycle.moveState(TA, id(1), { state: 'In Review' });
    await s.lifecycle.deleteDocument(TA, { document_id: id(1) });
    expect(await s.docs.find(T1, id(1))).toBeUndefined();
    const r = await s.service.restoreDocument(TA, { document_id: id(1) }, { comment: 'deleted by mistake' });
    expect(r).toMatchObject({ documentId: id(1), lifecycleState: 'In Review' });
    expect(await s.docs.find(T1, id(1))).toBeDefined();
    expect(s.life.events.at(-1)).toMatchObject({ from: 'Deleted', to: 'In Review', comment: 'deleted by mistake', actorId: TA.userId });
    expect(s.written.at(-1)).toMatchObject({ action: 'document.restored', result: 'success', targetId: id(1), detail: { to: 'In Review', comment: 'deleted by mistake' } });
  });

  it('works within the window and refuses after it, changing nothing', async () => {
    const s = await build();
    await s.deleteAt(1, '2026-11-20T10:00:00Z');
    expect(await code(s.service.restoreDocument(TA, { document_id: id(1) }, {}))).toBe('OK');
    await s.deleteAt(2, '2026-11-19T09:59:00Z');
    expect(await code(s.service.restoreDocument(TA, { document_id: id(2) }, {}))).toBe('RESTORE_WINDOW_OVER');
    expect(await s.docs.find(T1, id(2))).toBeUndefined();
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', detail: { code: 'RESTORE_WINDOW_OVER', operation: 'bin_restore' } });
    const wider = await build('active', 60);
    await wider.deleteAt(2, '2026-11-19T09:59:00Z');
    expect(await code(wider.service.restoreDocument(TA, { document_id: id(2) }, {}))).toBe('OK');
  });

  it('a document that is not in the bin, or does not exist, is not found', async () => {
    const s = await build();
    expect(await code(s.service.restoreDocument(TA, { document_id: id(1) }, {}))).toBe('NOT_FOUND');
    expect(await code(s.service.restoreDocument(TA, { document_id: id(9) }, {}))).toBe('NOT_FOUND');
  });

  it('the same request with the same key restores once and answers the same', async () => {
    const s = await build();
    await s.lifecycle.deleteDocument(TA, { document_id: id(1) });
    const a = await s.service.restoreDocument(TA, { document_id: id(1) }, {}, 'k-1');
    const b = await s.service.restoreDocument(TA, { document_id: id(1) }, {}, 'k-1');
    expect(b).toEqual(a);
    expect(s.written.filter((w) => w.action === 'document.restored')).toHaveLength(1);
  });

  it('refuses another tenant, the platform administrator and a closed tenant, and checks the input', async () => {
    const s = await build();
    await s.lifecycle.deleteDocument(TA, { document_id: id(1) });
    expect(await code(s.service.restoreDocument(OTHER, { document_id: id(1) }, {}))).toBe('NOT_FOUND');
    expect(await code(s.service.restoreDocument(ADMIN, { document_id: id(1) }, {}))).toBe('FORBIDDEN');
    expect(await code((await build('deleting')).service.restoreDocument(TA, { document_id: id(1) }, {}))).toBe('TRANSITION_REFUSED');
    expect(await fieldsOf(s.service.restoreDocument(TA, { document_id: 'x' }, {}))).toEqual(['document_id']);
    expect(await fieldsOf(s.service.restoreDocument(TA, { document_id: id(1) }, { comment: 'c'.repeat(501) }))).toEqual(['comment']);
    expect(await fieldsOf(s.service.restoreDocument(TA, { document_id: id(1) }, { extra: 1 }))).toEqual(['extra']);
    expect(await s.docs.find(T1, id(1))).toBeUndefined();
  });
});

describe('recycle bin view and clean-up (AC-DOC-26, AC-DOC-27)', () => {
  it('works out the deadline, the window test and the clean-up cutoff in days', () => {
    const d = new Date('2026-11-20T10:00:00Z');
    expect(restoreDeadline(d, 30).toISOString()).toBe('2026-12-20T10:00:00.000Z');
    expect(withinWindow(d, 30, new Date('2026-12-20T10:00:00Z'))).toBe(true);
    expect(withinWindow(d, 30, new Date('2026-12-20T10:00:01Z'))).toBe(false);
    expect(expiryCutoff(new Date('2026-12-20T10:00:00Z'), 30).toISOString()).toBe('2026-11-20T10:00:00.000Z');
    expect(stateAfterRestore('Approved')).toBe('Approved');
    expect(stateAfterRestore(undefined)).toBe('Draft');
    expect(stateAfterRestore('Deleted')).toBe('Draft');
  });

  it('lists only the deleted documents, with the day until which each can be restored', async () => {
    const s = await build();
    await s.deleteAt(2, '2026-12-10T10:00:00Z');
    const view = await s.service.listRecycleBin(TA);
    expect(view).toEqual([expect.objectContaining({ documentId: id(2), title: 'Doc 2', restorableUntil: new Date('2027-01-09T10:00:00Z'), before: 'Draft' })]);
    expect(await s.service.listRecycleBin(OTHER)).toEqual([]);
    expect(await code(s.service.listRecycleBin(EDITOR))).toBe('OK');
    expect(await code(s.service.listRecycleBin(ADMIN))).toBe('FORBIDDEN');
  });

  it('the clean-up removes only the documents whose window ended, with their files, and audits each', async () => {
    const s = await build();
    await s.deleteAt(1, '2026-10-01T10:00:00Z');
    await s.deleteAt(2, '2026-12-15T10:00:00Z');
    expect(await s.service.cleanRecycleBin(T1)).toEqual({ removed: 1, kept: 0, fileFailures: 0 });
    expect(s.docs.rows.map((r) => r.id).sort()).toEqual([id(2), id(3)]);
    expect(s.storage.files.has(s.keys[id(1)])).toBe(false);
    expect(s.storage.files.has(s.keys[id(2)])).toBe(true);
    expect(s.written.filter((w) => w.action === 'document.purged')).toEqual([expect.objectContaining({ actorId: 'system', targetId: id(1), detail: { from: 'recycle_bin', window_days: 30 } })]);
    expect(await s.service.cleanRecycleBin(T1)).toEqual({ removed: 0, kept: 0, fileFailures: 0 });
  });

  it('a document on legal hold is never removed from the bin, and a failed file removal is reported', async () => {
    const s = await build();
    await s.deleteAt(1, '2026-10-01T10:00:00Z');
    s.retention.holds.set(id(1), { by: TA.userId, at: new Date() });
    expect(await s.service.cleanRecycleBin(T1)).toEqual({ removed: 0, kept: 0, fileFailures: 0 });
    expect(s.docs.rows.map((r) => r.id)).toContain(id(1));
    s.retention.holds.delete(id(1));
    const failing = new SoftDeleteRestoreService(new InMemoryBin(s.docs, s.life), s.retention, { statusOf: async () => 'active' }, new RequestValidator(), { write: async (e: unknown) => { s.written.push(e as Record<string, unknown>); } }, { intercept: async (_t: string, _k: string, run: () => Promise<never>) => run() } as never, { of: async () => ({ days: 30 }) }, { removeMany: async () => { throw new Error('disk'); } }, () => s.clock.now);
    expect(await failing.cleanRecycleBin(T1)).toEqual({ removed: 1, kept: 0, fileFailures: 1 });
    expect(s.written.at(-1)).toMatchObject({ action: 'document.purge_files_failed' });
  });
});
