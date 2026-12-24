/**
 * @file    database.int.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Integration test of the export store. In plain words: this test proves against the real database that an export is kept and read back, and that another tenant or another document never reads it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/repositories/export-structured-output/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-05
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaExportsRepository } from './database';
import type { ExportRow } from './contract';

describeWithDatabase('PrismaExportsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaExportsRepository;
  let docs: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const doc = (tenantId: string, n: number) => ({ id: randomUUID(), tenantId, title: `E${n}`, tags: [], metadata: {}, profile: 'extract_and_structure', originalName: `e${n}.pdf`, contentType: 'application/pdf', sizeBytes: 100 + n, contentHash: String(n).padStart(64, '2'), storageKey: `k/e${n}`, createdBy: actor });
  const row = (tenantId: string, documentId: string): ExportRow => ({ id: randomUUID(), tenantId, documentId, format: 'docx', version: 2, revision: null, source: 'structure', nodeCount: 3, fileName: 'a-v2.docx', contentType: 'application/x', sizeBytes: 1234, sha256: 'ab'.repeat(32), storageKey: `${tenantId}/x`, createdBy: actor, createdAt: new Date('2026-12-24T10:00:00Z') });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Export ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaExportsRepository(db);
    docs = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.documentExport.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('keeps an export and reads it back for the same tenant and document (AC-GEN-03)', async () => {
    const d = await docs.save(doc(t1, 1));
    const saved = await repo.save(row(t1, d.id));
    expect(await repo.find(t1, d.id, saved.id)).toMatchObject({ id: saved.id, format: 'docx', version: 2, revision: null, nodeCount: 3, sizeBytes: 1234, createdBy: actor });
  });
  it('never reads an export through another tenant, another document or a bad identifier', async () => {
    const d = await docs.save(doc(t1, 2));
    const other = await docs.save(doc(t1, 3));
    const saved = await repo.save(row(t1, d.id));
    expect(await repo.find(t2, d.id, saved.id)).toBeUndefined();
    expect(await repo.find(t1, other.id, saved.id)).toBeUndefined();
    expect(await repo.find(t1, 'x', saved.id)).toBeUndefined();
    expect(await repo.find(t1, d.id, 'y')).toBeUndefined();
  });
  it('numbers the clean documents of a document 1, 2, 3 and leaves ordinary exports without a number (US-GEN01-005, AC-GEN-21)', async () => {
    const d = await docs.save(doc(t1, 5));
    const other = await docs.save(doc(t2, 6));
    const plain = await repo.save(row(t1, d.id));
    const one = await repo.save({ ...row(t1, d.id), draft: true }, true);
    const two = await repo.save(row(t1, d.id), true);
    const unrelated = await repo.save(row(t2, other.id), true);
    expect([plain.assemblyNo, one.assemblyNo, two.assemblyNo, unrelated.assemblyNo]).toEqual([null, 1, 2, 1]);
    expect([plain.draft, one.draft, two.draft]).toEqual([false, true, false]);
    expect(await repo.find(t1, d.id, two.id)).toMatchObject({ assemblyNo: 2, draft: false });
  });
  it('is removed with its document', async () => {
    const d = await docs.save(doc(t1, 4));
    const saved = await repo.save(row(t1, d.id));
    await db.document.delete({ where: { id: d.id } });
    expect(await repo.find(t1, d.id, saved.id)).toBeUndefined();
  });
});
