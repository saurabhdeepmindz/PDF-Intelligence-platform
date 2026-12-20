/**
 * @file    database.int.spec.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tests of the store of extracted content on a real database. In plain words: content is kept per tenant and version, the first copy wins, a document of another tenant has none, and removing a document removes its content.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaTextExtractionRepository } from './database';

describeWithDatabase('PrismaTextExtractionRepository', () => {
  let db: PrismaClient;
  let repo: PrismaTextExtractionRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `C${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `c${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100, contentHash: `${n}`.padStart(64, 'e'), storageKey: `k/${n}`, createdBy: actor });
  const pages = (text: string) => [{ page: 1, width: 612, height: 792, blocks: [{ text, bbox: { x: 72, y: 76, width: 40, height: 12 }, size: 12, font: { typeface: 'Helvetica', bold: false, italic: false, color: '#000000' } }] }];

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Content ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaTextExtractionRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('keeps the pages as they were given and finds them again by tenant, document and version', async () => {
    const d = await docs.save(doc(t1, 1));
    const saved = await repo.save({ tenantId: t1, documentId: d.id, version: 1, engine: 'native-light-1', pageCount: 1, pages: pages('Hello'), extras: {} });
    expect(saved.extractedAt).toBeInstanceOf(Date);
    expect(await repo.find(t1, d.id, 1)).toMatchObject({ engine: 'native-light-1', pageCount: 1, pages: pages('Hello'), extras: {} });
    expect(await repo.find(t1, d.id, 2)).toBeUndefined();
  });
  it('gives nothing to another tenant', async () => {
    const d = await docs.save(doc(t1, 2));
    await repo.save({ tenantId: t1, documentId: d.id, version: 1, engine: 'e', pageCount: 1, pages: pages('Secret'), extras: {} });
    expect(await repo.find(t2, d.id, 1)).toBeUndefined();
  });
  it('lets the first copy win when two reads keep the same version at once', async () => {
    const d = await docs.save(doc(t1, 3));
    const both = await Promise.all([repo.save({ tenantId: t1, documentId: d.id, version: 1, engine: 'a', pageCount: 1, pages: pages('A'), extras: {} }), repo.save({ tenantId: t1, documentId: d.id, version: 1, engine: 'b', pageCount: 1, pages: pages('B'), extras: {} })]);
    expect(both[0].engine).toBe(both[1].engine);
    expect(await db.extractedContent.count({ where: { documentId: d.id } })).toBe(1);
  });
  it('puts a newer reading in place of the kept one, keeping one row', async () => {
    const d = await docs.save(doc(t1, 5));
    await repo.save({ tenantId: t1, documentId: d.id, version: 1, engine: 'old', pageCount: 1, pages: pages('Old'), extras: {} });
    const again = await repo.replace({ tenantId: t1, documentId: d.id, version: 1, engine: 'new', pageCount: 1, pages: pages('New'), extras: {} });
    expect(again.engine).toBe('new');
    expect(await repo.find(t1, d.id, 1)).toMatchObject({ engine: 'new', pages: pages('New'), extras: {} });
    expect(await db.extractedContent.count({ where: { documentId: d.id } })).toBe(1);
    const first = await docs.save(doc(t1, 6));
    expect((await repo.replace({ tenantId: t1, documentId: first.id, version: 1, engine: 'x', pageCount: 1, pages: pages('Fresh'), extras: {} })).engine).toBe('x');
  });
  it('keeps what belongs to the whole document with the pages', async () => {
    const d = await docs.save(doc(t1, 7));
    const outline = { source: 'bookmarks' as const, items: [{ title: 'Chapter 1', level: 1, page: 1 }], tagged: false, tagHeadings: [] };
    await repo.save({ tenantId: t1, documentId: d.id, version: 1, engine: 'e', pageCount: 1, pages: pages('x'), extras: { outline } });
    expect((await repo.find(t1, d.id, 1))?.extras).toEqual({ outline });
    const plain = await docs.save(doc(t1, 8));
    expect((await repo.save({ tenantId: t1, documentId: plain.id, version: 1, engine: 'e', pageCount: 1, pages: pages('y'), extras: {} })).extras).toEqual({});
  });
  it('removes the content with the document', async () => {
    const d = await docs.save(doc(t1, 4));
    await repo.save({ tenantId: t1, documentId: d.id, version: 1, engine: 'e', pageCount: 1, pages: pages('Gone'), extras: {} });
    await db.document.delete({ where: { id: d.id } });
    expect(await db.extractedContent.count({ where: { documentId: d.id } })).toBe(0);
  });
});
