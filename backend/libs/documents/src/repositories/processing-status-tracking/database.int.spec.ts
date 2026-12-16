/**
 * @file    database.int.spec.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Tests of the status store on a real database. In plain words: a change of status is written once with its time, history is read in order, and another tenant sees nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-009
 * @ac       AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-11
 * @subtask  ST-ING01-009-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSingleFileUploadRepository } from '../single-file-upload';
import { PrismaProcessingStatusTrackingRepository } from './database';

describeWithDatabase('PrismaProcessingStatusTrackingRepository', () => {
  let db: PrismaClient;
  let repo: PrismaProcessingStatusTrackingRepository;
  let uploads: PrismaSingleFileUploadRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cb';
  const doc = (tenantId: string) => ({ id: randomUUID(), tenantId, title: 'Report', tags: ['a'], metadata: { k: 'v' }, profile: 'standard', originalName: 'r.pdf', contentType: 'application/pdf', sizeBytes: 10, contentHash: 'a'.repeat(64), storageKey: 'k/k.pdf', createdBy: actor });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Doc ${n} ${Math.random()}`, shortCode: `D${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaProcessingStatusTrackingRepository(db);
    uploads = new PrismaSingleFileUploadRepository(db);
  });
  afterAll(async () => {
    await db.document.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('writes the first two entries of the history when a document is saved and queued', async () => {
    const d = doc(t1);
    await uploads.save(d);
    await uploads.markQueued(t1, d.id, randomUUID());
    expect((await repo.history(t1, d.id)).map((h) => h.status)).toEqual(['Uploaded', 'Queued']);
  });
  it('records a change once, with its reason, and does nothing for the same status', async () => {
    const d = doc(t1);
    await uploads.save(d);
    expect(await repo.recordStatus(t1, d.id, 'Failed', 'Processing stopped.')).toBe(true);
    expect(await repo.recordStatus(t1, d.id, 'Failed', 'Processing stopped.')).toBe(false);
    expect((await repo.find(t1, d.id))).toMatchObject({ status: 'Failed', statusReason: 'Processing stopped.' });
    const h = await repo.history(t1, d.id);
    expect(h.map((x) => x.status)).toEqual(['Uploaded', 'Failed']);
    expect(h[1].at.getTime()).toBeGreaterThanOrEqual(h[0].at.getTime());
  });
  it('never shows or changes a document of another tenant', async () => {
    const d = doc(t1);
    await uploads.save(d);
    expect(await repo.find(t2, d.id)).toBeUndefined();
    expect(await repo.recordStatus(t2, d.id, 'Completed')).toBe(false);
    expect(await repo.history(t2, d.id)).toEqual([]);
  });
  it('reads the job of a document with its steps in order, for its own tenant only', async () => {
    const d = doc(t1);
    await uploads.save(d);
    const job = await db.job.create({ data: { tenantId: t1, pipelineId: '00000000-0000-4000-8100-000000000001', pipelineVersion: 1, documentId: d.id, requestedBy: actor, steps: { create: [{ position: 1, step: 'extract' }, { position: 0, step: 'validate', state: 'succeeded' }] } } });
    expect((await repo.jobProgress(t1, job.id))?.steps.map((s) => s.step)).toEqual(['validate', 'extract']);
    expect(await repo.jobProgress(t2, job.id)).toBeUndefined();
    await db.job.delete({ where: { id: job.id } });
  });
});
