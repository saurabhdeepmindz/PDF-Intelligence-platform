/**
 * @file    database.int.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the database stores of redactions and data types. In plain words: a proposal and its items are written together and read back in order, another tenant never reads them, and a type name is used once per tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/redactions/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-001
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-29, API-DOC-41, API-DOC-42, API-DOC-43
 * @subtask  ST-RDX01-001-BE-05
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaRedactionTypesRepository } from '../redaction-types/database';
import { PrismaRedactionsRepository } from './database';
import type { RedactionRow } from './contract';

describeWithDatabase('PrismaRedactionsRepository and PrismaRedactionTypesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaRedactionsRepository;
  let types: PrismaRedactionTypesRepository;
  let t1: string;
  let t2: string;
  let doc: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const item = (page: number, start: number) => ({ id: randomUUID(), type: 'pan', page, blockId: `b${page}`, start, end: start + 10, confidence: 0.95, level: 'high' as const, needsReview: false, preview: '********4F', decision: 'proposed' as const, source: 'detected' as const });
  const row = (tenantId: string, documentId: string): RedactionRow => ({ id: randomUUID(), tenantId, documentId, version: 2, status: 'proposed', itemCount: 3, flagged: 0, truncated: false, createdBy: actor, createdAt: new Date(), items: [item(2, 5), item(1, 9), item(1, 2)] });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Redaction ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaRedactionsRepository(db);
    types = new PrismaRedactionTypesRepository(db);
    doc = (await new PrismaSingleFileUploadRepository(db).save({ id: randomUUID(), tenantId: t1, title: 'R1', tags: [], metadata: {}, profile: 'extract_and_structure', originalName: 'r1.pdf', contentType: 'application/pdf', sizeBytes: 100, contentHash: '3'.repeat(64), storageKey: 'k/r1', createdBy: actor })).id;
  });
  afterAll(async () => {
    await db.redaction.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.redactionType.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('writes a proposal with its items and reads it back with the items in the order of the document (AC-RDX-02)', async () => {
    const saved = await repo.save(row(t1, doc));
    const back = await repo.find(t1, doc, saved.id);
    expect(back).toMatchObject({ id: saved.id, version: 2, status: 'proposed', itemCount: 3, createdBy: actor });
    expect(back?.items.map((i) => [i.page, i.start])).toEqual([[1, 2], [1, 9], [2, 5]]);
    expect(back?.items[0]).toMatchObject({ type: 'pan', level: 'high', needsReview: false, preview: '********4F', decision: 'proposed' });
  });
  it('never reads a proposal through another tenant, another document or a bad identifier (AC-RDX-05)', async () => {
    const saved = await repo.save(row(t1, doc));
    expect(await repo.find(t2, doc, saved.id)).toBeUndefined();
    expect(await repo.find(t1, randomUUID(), saved.id)).toBeUndefined();
    expect(await repo.find(t1, doc, 'x')).toBeUndefined();
  });
  it('keeps none of the items when one cannot be written', async () => {
    const r = row(t1, doc);
    const before = await db.redactionItem.count({ where: { tenantId: t1 } });
    await expect(repo.save({ ...r, items: [r.items[0], { ...r.items[1], id: r.items[0].id }] })).rejects.toBeDefined();
    expect(await db.redactionItem.count({ where: { tenantId: t1 } })).toBe(before);
    expect(await db.redaction.count({ where: { id: r.id } })).toBe(0);
  });
  it('adds finds of a person to an open proposal and counts them, and refuses a closed one or another tenant (AC-RDX-07)', async () => {
    const saved = await repo.save(row(t1, doc));
    const added = { ...item(3, 1), source: 'person' as const, decision: 'approved' as const, decidedBy: actor, decidedAt: new Date() };
    const back = await repo.addItems(t1, doc, saved.id, [added]);
    expect(back?.itemCount).toBe(4);
    expect(back?.items.find((i) => i.id === added.id)).toMatchObject({ source: 'person', decision: 'approved', decidedBy: actor });
    expect(await repo.addItems(t2, doc, saved.id, [item(3, 2)])).toBeUndefined();
    expect(await repo.claim(t1, doc, saved.id)).toBe(true);
    expect(await repo.addItems(t1, doc, saved.id, [item(3, 3)])).toBeUndefined();
  });
  it('sets decisions of an open proposal and keeps who and when (AC-RDX-08, AC-RDX-10)', async () => {
    const saved = await repo.save(row(t1, doc));
    const at = new Date('2026-12-25T10:00:00Z');
    const back = await repo.decide(t1, doc, saved.id, [{ id: saved.items[0].id, decision: 'approved', by: actor, at }, { id: saved.items[1].id, decision: 'rejected', by: actor, at }]);
    expect(back?.items.map((i) => i.decision).sort()).toEqual(['approved', 'proposed', 'rejected']);
    expect(back?.items.find((i) => i.decision === 'rejected')).toMatchObject({ decidedBy: actor, decidedAt: at });
    expect(await repo.decide(t2, doc, saved.id, [{ id: saved.items[0].id, decision: 'approved', by: actor, at }])).toBeUndefined();
  });
  it('lets only one caller claim a proposal, gives the claim back, and closes it as applied (AC-RDX-09)', async () => {
    const saved = await repo.save(row(t1, doc));
    expect(await repo.claim(t1, doc, saved.id)).toBe(true);
    expect(await repo.claim(t1, doc, saved.id)).toBe(false);
    await repo.release(t1, doc, saved.id);
    expect(await repo.claim(t1, doc, saved.id)).toBe(true);
    expect(await repo.finish(t2, doc, saved.id, { version: 2, by: actor, at: new Date() })).toBeUndefined();
    const done = await repo.finish(t1, doc, saved.id, { version: 2, by: actor, at: new Date('2026-12-25T11:00:00Z') });
    expect(done).toMatchObject({ status: 'applied', appliedVersion: 2, appliedBy: actor });
    expect(await repo.claim(t1, doc, saved.id)).toBe(false);
    expect(await repo.finish(t1, doc, saved.id, { version: 3, by: actor, at: new Date() })).toBeUndefined();
  });
  it('uses a type name once per tenant and lists by name for the tenant only (AC-RDX-04)', async () => {
    const t = (tenantId: string, name: string) => ({ id: randomUUID(), tenantId, name, label: name, mask: 'AAA-999', createdBy: actor, createdAt: new Date() });
    await types.save(t(t2, 'zed_no'));
    await types.save(t(t2, 'alpha_no'));
    await expect(types.save(t(t2, 'alpha_no'))).rejects.toMatchObject({ message: 'VALIDATION_FAILED', fields: [{ field: 'name' }] });
    await types.save(t(t1, 'alpha_no'));
    expect((await types.list(t2)).map((r) => r.name)).toEqual(['alpha_no', 'zed_no']);
  });
});
