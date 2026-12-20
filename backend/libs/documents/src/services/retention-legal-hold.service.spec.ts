/**
 * @file    retention-legal-hold.service.spec.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * Tests of retention and legal hold. In plain words: a hold is placed and released with a record, a second request changes nothing, a document on hold cannot be deleted or purged, documents due for purge are listed ahead of time and purged on a run, and another tenant, the platform administrator and a closed tenant are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DOC01-008
 * @ac       AC-DOC-24, AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-15, API-DOC-16
 * @subtask  ST-DOC01-008-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { purgeCutoff, purgeDate } from '../policies/retention-legal-hold.policy';
import { InMemoryDocuments, InMemoryStorage } from '../testing/in-memory-documents';
import { InMemoryLifecycle } from '../testing/in-memory-lifecycle';
import { InMemoryRetention } from '../testing/in-memory-retention';
import { DocumentLifecycleStatesService } from './document-lifecycle-states.service';
import { RetentionLegalHoldService } from './retention-legal-hold.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: T1, role: 'A4' };
const EDITOR = { userId: '00000000-0000-4000-8000-0000000000a2', tenantId: T1, role: 'A1' };
const OTHER = { userId: '00000000-0000-4000-8000-0000000000b1', tenantId: T2, role: 'A4' };
const ADMIN = { userId: 'admin-1', tenantId: 'platform', role: 'A3' };
const NOW = new Date('2026-12-20T10:00:00Z');
const id = (n: number) => `00000000-0000-4000-8000-0000000000d${n}`;
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fieldsOf = (p: Promise<unknown>) => p.then(() => [], (e: { fields?: { field: string }[] }) => (e.fields ?? []).map((f) => f.field));

async function build(status = 'active', years = 7) {
  const docs = new InMemoryDocuments();
  const storage = new InMemoryStorage();
  const retention = new InMemoryRetention(docs);
  const life = new InMemoryLifecycle(docs, retention.holds);
  const written: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { written.push(e as Record<string, unknown>); } };
  const keys: Record<string, string> = {};
  for (const [n, stored] of [[1, '2026-01-01T00:00:00Z'], [2, '2019-06-01T00:00:00Z'], [3, '2018-01-15T00:00:00Z']] as const) {
    keys[id(n)] = await storage.put(T1, id(n), Buffer.from(`file ${n}`));
    await docs.save({ id: id(n), tenantId: T1, title: `Doc ${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `${n}.pdf`, contentType: 'application/pdf', sizeBytes: 5, contentHash: `h${n}`, storageKey: keys[id(n)], createdBy: TA.userId });
    docs.rows.find((r) => r.id === id(n))!.createdAt = new Date(stored);
  }
  const tenants = { statusOf: async () => status };
  const service = new RetentionLegalHoldService(retention, tenants, new RequestValidator(), audit, { of: async () => ({ documentYears: years }) }, storage, () => NOW);
  const lifecycle = new DocumentLifecycleStatesService(life, tenants, new RequestValidator(), audit);
  return { docs, storage, retention, written, service, lifecycle, keys };
}

describe('legal hold (API-DOC-15, API-DOC-16)', () => {
  it('places a hold with the person, time and reason, and records it', async () => {
    const s = await build();
    const v = await s.service.placeLegalHold(TA, { document_id: id(1) }, { reason: 'court case 42' });
    expect(v).toMatchObject({ documentId: id(1), held: true, reason: 'court case 42', placedBy: TA.userId, placedAt: NOW });
    expect(s.written.at(-1)).toMatchObject({ action: 'document.legal_hold_placed', result: 'success', targetId: id(1), detail: { reason: 'court case 42' } });
  });

  it('a second request keeps the first hold and writes no second record', async () => {
    const s = await build();
    await s.service.placeLegalHold(TA, { document_id: id(1) }, { reason: 'first' });
    const again = await s.service.placeLegalHold({ ...TA, userId: '00000000-0000-4000-8000-0000000000a9' }, { document_id: id(1) }, { reason: 'second' });
    expect(again).toMatchObject({ held: true, reason: 'first', placedBy: TA.userId });
    expect(s.written.filter((w) => w.action === 'document.legal_hold_placed')).toHaveLength(1);
  });

  it('releases the hold, and releasing again changes nothing', async () => {
    const s = await build();
    await s.service.placeLegalHold(TA, { document_id: id(1) }, {});
    await s.service.releaseLegalHold(TA, { document_id: id(1) });
    await s.service.releaseLegalHold(TA, { document_id: id(1) });
    expect(s.retention.holds.size).toBe(0);
    expect(s.written.filter((w) => w.action === 'document.legal_hold_released')).toHaveLength(1);
  });

  it('a document on hold cannot be deleted by any route until the hold is released', async () => {
    const s = await build();
    await s.service.placeLegalHold(TA, { document_id: id(1) }, {});
    expect(await code(s.lifecycle.deleteDocument(TA, { document_id: id(1) }))).toBe('LEGAL_HOLD');
    expect(await s.docs.find(T1, id(1))).toBeDefined();
    expect(s.written.at(-1)).toMatchObject({ action: 'document.refused', detail: { code: 'LEGAL_HOLD', operation: 'lifecycle_delete' } });
    await s.service.releaseLegalHold(TA, { document_id: id(1) });
    expect(await code(s.lifecycle.deleteDocument(TA, { document_id: id(1) }))).toBe('OK');
  });

  it('refuses another tenant, a role that may not hold, the platform administrator and a closed tenant', async () => {
    const s = await build();
    expect(await code(s.service.placeLegalHold(OTHER, { document_id: id(1) }, {}))).toBe('NOT_FOUND');
    expect(await code(s.service.releaseLegalHold(OTHER, { document_id: id(1) }))).toBe('NOT_FOUND');
    expect(await code(s.service.placeLegalHold(EDITOR, { document_id: id(1) }, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.placeLegalHold(ADMIN, { document_id: id(1) }, {}))).toBe('FORBIDDEN');
    expect(await code((await build('deleting')).service.placeLegalHold(TA, { document_id: id(1) }, {}))).toBe('TRANSITION_REFUSED');
    expect(await code(s.service.placeLegalHold(TA, { document_id: id(9) }, {}))).toBe('NOT_FOUND');
    expect(s.retention.holds.size).toBe(0);
  });

  it('checks the identifier, the reason and unknown fields, and names the field', async () => {
    const s = await build();
    expect(await fieldsOf(s.service.placeLegalHold(TA, { document_id: 'x' }, {}))).toEqual(['document_id']);
    expect(await fieldsOf(s.service.placeLegalHold(TA, { document_id: id(1) }, { reason: 'x'.repeat(501) }))).toEqual(['reason']);
    expect(await fieldsOf(s.service.placeLegalHold(TA, { document_id: id(1) }, { reason: '' }))).toEqual(['reason']);
    expect(await fieldsOf(s.service.placeLegalHold(TA, { document_id: id(1) }, { extra: 1 }))).toEqual(['extra']);
    expect(await fieldsOf(s.service.releaseLegalHold(TA, { document_id: `${id(1)};drop` }))).toEqual(['document_id']);
  });
});

describe('retention and purge (AC-DOC-24, AC-DOC-25, AC-DOC-27)', () => {
  it('works out the purge day from the retention years and the look-ahead cutoff', () => {
    expect(purgeDate(new Date('2019-06-01T00:00:00Z'), 7).toISOString()).toBe('2026-06-01T00:00:00.000Z');
    expect(purgeCutoff(NOW, 7).toISOString()).toBe('2019-12-20T10:00:00.000Z');
    expect(purgeCutoff(NOW, 7, 30).toISOString()).toBe('2020-01-19T10:00:00.000Z');
  });

  it('lists the documents due for purge, with the day, and looks ahead on request', async () => {
    const s = await build();
    const due = await s.service.listDueForPurge(TA);
    expect(due.map((d) => d.documentId)).toEqual([id(3), id(2)]);
    expect(due[0]).toMatchObject({ title: 'Doc 3', purgeOn: new Date('2025-01-15T00:00:00Z') });
    expect((await s.service.listDueForPurge(TA, { within_days: 365 })).map((d) => d.documentId)).toEqual([id(3), id(2)]);
    expect((await (await build('active', 8)).service.listDueForPurge(TA)).map((d) => d.documentId)).toEqual([id(3)]);
    expect((await (await build('active', 8)).service.listDueForPurge(TA, { within_days: 365 })).map((d) => d.documentId)).toEqual([id(3), id(2)]);
  });

  it('does not list a document on hold, and refuses a look-ahead outside the limits', async () => {
    const s = await build();
    await s.service.placeLegalHold(TA, { document_id: id(3) }, {});
    expect((await s.service.listDueForPurge(TA)).map((d) => d.documentId)).toEqual([id(2)]);
    expect(await fieldsOf(s.service.listDueForPurge(TA, { within_days: 366 }))).toEqual(['within_days']);
    expect(await code(s.service.listDueForPurge(OTHER))).toBe('OK');
    expect(await s.service.listDueForPurge(OTHER)).toEqual([]);
  });

  it('a purge run removes the due documents and their files, never one on hold, and audits each', async () => {
    const s = await build();
    await s.service.placeLegalHold(TA, { document_id: id(3) }, { reason: 'audit' });
    const report = await s.service.purgeDue(T1);
    expect(report).toEqual({ purged: 1, kept: 0, fileFailures: 0 });
    expect(s.docs.rows.map((r) => r.id).sort()).toEqual([id(1), id(3)]);
    expect(s.storage.files.has(s.keys[id(2)])).toBe(false);
    expect(s.storage.files.has(s.keys[id(3)])).toBe(true);
    expect(s.written.filter((w) => w.action === 'document.purged')).toEqual([expect.objectContaining({ actorId: 'system', targetId: id(2), detail: expect.objectContaining({ retention_years: 7 }) })]);
    expect(await s.service.purgeDue(T1)).toEqual({ purged: 0, kept: 0, fileFailures: 0 });
  });

  it('keeps the document when a hold is placed between the list and the purge, and reports a failed file removal', async () => {
    const s = await build();
    const racing = { ...s.retention, due: s.retention.due.bind(s.retention), place: s.retention.place.bind(s.retention), release: s.retention.release.bind(s.retention), purge: async () => false };
    const svc = new RetentionLegalHoldService(racing as never, { statusOf: async () => 'active' }, new RequestValidator(), { write: async () => undefined }, { of: async () => ({ documentYears: 7 }) }, s.storage, () => NOW);
    expect(await svc.purgeDue(T1)).toEqual({ purged: 0, kept: 2, fileFailures: 0 });
    const failing = new RetentionLegalHoldService(s.retention, { statusOf: async () => 'active' }, new RequestValidator(), { write: async (e: unknown) => { s.written.push(e as Record<string, unknown>); } }, { of: async () => ({ documentYears: 7 }) }, { removeMany: async () => { throw new Error('disk'); } }, () => NOW);
    expect(await failing.purgeDue(T1)).toEqual({ purged: 2, kept: 0, fileFailures: 2 });
    expect(s.written.filter((w) => w.action === 'document.purge_files_failed')).toHaveLength(2);
  });
});
