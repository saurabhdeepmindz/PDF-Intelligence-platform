/**
 * @file    database.int.spec.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Tests of the store of text-recognition results on a real database. In plain words: a result is kept per tenant and version, replaced by a newer one, hidden from another tenant, and removed with its document.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OCR01-002
 * @ac       AC-OCR-01, AC-OCR-02, AC-OCR-03, AC-OCR-04, AC-OCR-05, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-002-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaOcrResultsRepository } from './database';

describeWithDatabase('PrismaOcrResultsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaOcrResultsRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `O${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `o${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100, contentHash: `${n}`.padStart(64, 'f'), storageKey: `k/o${n}`, createdBy: actor });
  const pages = (text: string) => [{ page: 1, width: 595, height: 842, status: 'recognised' as const, source: 'recognition' as const, cleanup: [] as string[], languages: [] as string[], reason: null, engine: 'e', settings: {}, meanConfidence: 1, words: [{ text, confidence: 1, bbox: { x: 1, y: 2, width: 3, height: 4 } }] }];

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Ocr ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaOcrResultsRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('keeps the pages and the settings and finds them again by tenant, document and version', async () => {
    const d = await docs.save(doc(t1, 1));
    const saved = await repo.store({ tenantId: t1, documentId: d.id, version: 1, engine: 'e1', settings: { a: 1 }, pageCount: 1, pages: pages('Hello') });
    expect(saved.recognisedAt).toBeInstanceOf(Date);
    expect(await repo.find(t1, d.id, 1)).toMatchObject({ engine: 'e1', settings: { a: 1 }, pageCount: 1, pages: pages('Hello') });
    expect(await repo.find(t1, d.id, 2)).toBeUndefined();
  });
  it('gives nothing to another tenant', async () => {
    const d = await docs.save(doc(t1, 2));
    await repo.store({ tenantId: t1, documentId: d.id, version: 1, engine: 'e', settings: {}, pageCount: 1, pages: pages('Secret') });
    expect(await repo.find(t2, d.id, 1)).toBeUndefined();
  });
  it('puts a newer reading in place of the kept one, keeping one row', async () => {
    const d = await docs.save(doc(t1, 3));
    await repo.store({ tenantId: t1, documentId: d.id, version: 1, engine: 'old', settings: {}, pageCount: 1, pages: pages('Old') });
    const again = await repo.store({ tenantId: t1, documentId: d.id, version: 1, engine: 'new', settings: { b: 2 }, pageCount: 1, pages: pages('New') });
    expect(again.engine).toBe('new');
    expect(await db.ocrResult.count({ where: { documentId: d.id } })).toBe(1);
  });
  it('removes the result with its document', async () => {
    const d = await docs.save(doc(t1, 4));
    await repo.store({ tenantId: t1, documentId: d.id, version: 1, engine: 'e', settings: {}, pageCount: 1, pages: pages('Gone') });
    await db.document.delete({ where: { id: d.id } });
    expect(await db.ocrResult.count({ where: { documentId: d.id } })).toBe(0);
  });
  it('adds corrections one after the other, keeps the earlier ones, and gives nothing for another tenant or a missing result', async () => {
    const d = await docs.save(doc(t1, 9));
    await repo.store({ tenantId: t1, documentId: d.id, version: 1, engine: 'e1', settings: {}, pageCount: 1, pages: pages('Hello') });
    const a = { page: 1, word: 0, original: 'Hello', text: 'Hallo', by: actor, at: '2026-12-22T10:00:00.000Z' };
    const b = { page: 1, word: 0, original: 'Hello', text: 'Hullo', by: actor, at: '2026-12-22T11:00:00.000Z' };
    await Promise.all([repo.addCorrection(t1, d.id, 1, a), repo.addCorrection(t1, d.id, 1, b)]);
    expect((await repo.find(t1, d.id, 1))?.corrections).toHaveLength(2);
    expect(await repo.addCorrection(t2, d.id, 1, a)).toBeUndefined();
    expect(await repo.addCorrection(t1, d.id, 7, a)).toBeUndefined();
    const again = await repo.store({ tenantId: t1, documentId: d.id, version: 1, engine: 'e2', settings: {}, pageCount: 1, pages: pages('Hello') });
    expect(again.corrections).toEqual([]);   // corrections belong to the reading they correct
  });
});
