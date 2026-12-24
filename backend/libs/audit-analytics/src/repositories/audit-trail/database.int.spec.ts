/**
 * @file    database.int.spec.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Tests of the audit trail on a real database. In plain words: a line is added at the end of the chain of its tenant, never changed or deleted, a second writer on the same link is turned away, and the trail is read back newest first in pages by filter.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AUD01-004
 * @ac       AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03, AC-SEC-PADM-18-04, AC-SEC-PADM-18-05
 * @contract API-AUD-01, API-AUD-02
 * @subtask  ST-AUD01-004-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { AuditWriter } from '../../services/audit-writer.service';
import type { AuditRecord } from '../../services/audit-writer.service';
import { PrismaAuditTrailRepository } from './database';

describeWithDatabase('PrismaAuditTrailRepository', () => {
  let db: PrismaClient;
  let repo: PrismaAuditTrailRepository;
  const t1 = `pack-trail-${Math.random().toString(16).slice(2)}`;
  const t2 = `pack-trail-${Math.random().toString(16).slice(2)}`;
  const rec = (tenantId: string, prevHash: string, hash: string, over: Partial<AuditRecord> = {}): AuditRecord => ({ tenantId, actorId: 'u1', action: 'x.done', result: 'success', at: Date.UTC(2026, 11, 1), retainUntil: Date.UTC(2027, 11, 1), prevHash, hash, ...over });

  beforeAll(() => { db = createDatabaseClient(TEST_DATABASE_URL as string); repo = new PrismaAuditTrailRepository(db); });
  afterAll(async () => { await db.$disconnect(); });   // audit lines cannot be deleted: the pack uses names of its own

  it('adds a line at the end of the chain and refuses a second writer on the same link', async () => {
    expect(await repo.tail(t1)).toBeUndefined();
    expect(await repo.append(rec(t1, 'genesis', 'a1'), undefined)).toBe(true);
    expect(await repo.append(rec(t1, 'genesis', 'a1b'), undefined)).toBe(false);          // tail moved
    expect(await repo.append(rec(t1, 'genesis', 'a1c'), 'a1')).toBe(false);               // the same link twice
    expect(await repo.append(rec(t1, 'a1', 'a2', { at: Date.UTC(2026, 11, 2) }), 'a1')).toBe(true);
    expect(await repo.tail(t1)).toBe('a2');
    expect(await repo.tail(t2)).toBeUndefined();
  });
  it('finds the end of the chain by the links and not by the time, so that entries of the same moment do not stop the chain', async () => {
    for (let n = 0; n < 12; n += 1) {   // the ids are random: half of the pairs would end in the wrong order if the end were found by time
      const t = `${t1}-tie-${n}`;
      const same = { at: Date.UTC(2026, 11, 5) };
      expect(await repo.append(rec(t, 'genesis', `x${n}a`, same), undefined)).toBe(true);
      expect(await repo.append(rec(t, `x${n}a`, `x${n}b`, same), `x${n}a`)).toBe(true);
      expect(await repo.append(rec(t, `x${n}b`, `x${n}c`, { at: Date.UTC(2026, 11, 4) }), `x${n}b`)).toBe(true);   // stored last although it took its time earlier
      expect(await repo.tail(t)).toBe(`x${n}c`);
    }
  });
  it('gives every one of twelve writers at once its own place in the chain, without a failed write (found at S172: eight tries were not enough)', async () => {
    const writer = new AuditWriter(repo, { raise: async () => undefined }, { retentionDays: 30, failureThreshold: 99, windowSeconds: 600, alertOwner: 'o' });
    const t = `${t1}-twelve`;
    for (let round = 0; round < 3; round += 1) {
      const done = await Promise.allSettled(Array.from({ length: 12 }, (_, i) => writer.write({ actorId: `u${i}`, action: 'x.done', tenantId: t, result: 'success' })));
      expect(done.filter((d) => d.status === 'rejected')).toHaveLength(0);
    }
    const lines = (await repo.search({ tenantId: t, limit: 100 })).items;
    expect(lines).toHaveLength(36);
    expect(new Set(lines.map((l) => l.prevHash)).size).toBe(36);
  });
  it('refuses to change or delete a line, whoever asks', async () => {
    const row = await db.auditEvent.findFirstOrThrow({ where: { tenantId: t1, hash: 'a1' } });
    await expect(db.auditEvent.update({ where: { id: row.id }, data: { action: 'changed' } })).rejects.toThrow(/cannot be changed or deleted/);
    await expect(db.auditEvent.delete({ where: { id: row.id } })).rejects.toThrow(/cannot be changed or deleted/);
    await expect(db.auditEvent.deleteMany({ where: { tenantId: t1 } })).rejects.toThrow();
    await expect(db.auditEvent.create({ data: { tenantId: t1, actorId: 'u', action: 'a', result: 'maybe', at: 1n, retainUntil: 1n, prevHash: 'p', hash: 'h' } })).rejects.toThrow();
  });
  it('writes the chain through the audit writer and counts failures in a window', async () => {
    const writer = new AuditWriter(repo, { raise: async () => undefined }, { retentionDays: 30, failureThreshold: 99, windowSeconds: 600, alertOwner: 'o' });
    await writer.write({ actorId: 'bad', action: 'login.failed', tenantId: t2, result: 'refused', detail: { password: 'hunter2', note: 'ok' } });
    await writer.write({ actorId: 'bad', action: 'login.failed', tenantId: t2, result: 'refused' });
    expect(await repo.countRecentFailures(t2, 'bad', Date.now() - 60_000)).toBe(2);
    expect(await repo.countRecentFailures(t2, 'someone-else', 0)).toBe(0);
    const stored = (await repo.search({ tenantId: t2, limit: 10 })).items;
    expect(stored).toHaveLength(2);
    expect(JSON.stringify(stored)).not.toContain('hunter2');
    expect(stored[1].prevHash).toBe('genesis');
    expect(stored[0].prevHash).toBe(stored[1].hash);
  });
  it('reads back newest first, in pages, by filter, and refuses a cursor it did not make', async () => {
    const all = (await repo.search({ tenantId: t1, limit: 10 })).items;
    expect(all.map((e) => e.hash)).toEqual(['a2', 'a1']);
    const first = await repo.search({ tenantId: t1, limit: 1 });
    expect(first.items.map((e) => e.hash)).toEqual(['a2']);
    expect((await repo.search({ tenantId: t1, limit: 1, cursor: first.nextCursor })).items.map((e) => e.hash)).toEqual(['a1']);
    expect((await repo.search({ tenantId: t1, limit: 10, fromMs: Date.UTC(2026, 11, 2) })).items.map((e) => e.hash)).toEqual(['a2']);
    expect((await repo.search({ tenantId: t1, limit: 10, action: 'x.' })).items).toHaveLength(2);
    expect((await repo.search({ tenantId: t1, limit: 10, actorId: 'nobody' })).items).toEqual([]);
    expect((await repo.search({ tenantId: t2, limit: 10, result: 'success' })).items).toEqual([]);
    await expect(repo.search({ limit: 1, cursor: Buffer.from('nope').toString('base64url') })).rejects.toThrow('CURSOR_INVALID');
    expect((await repo.forExport({ tenantId: t1 }, 10)).map((e) => e.hash)).toEqual(['a1', 'a2']);
    expect(await repo.forExport({ tenantId: t1 }, 1)).toHaveLength(1);
  });
  it('knows whether a tenant exists', async () => {
    expect(await repo.tenantExists('00000000-0000-4000-8000-0000000000ff')).toBe(false);
  });
});
