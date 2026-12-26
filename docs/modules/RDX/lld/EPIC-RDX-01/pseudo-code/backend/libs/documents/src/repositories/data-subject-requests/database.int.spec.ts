/**
 * @file    database.int.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the database store of data-subject requests against a real database. In plain words: the tenant is on every read; the results are kept as they were written.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/data-subject-requests/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-006
 * @ac       AC-RDX-24, AC-RDX-25, AC-RDX-26, AC-RDX-27, AC-RDX-28, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-53, API-DOC-54, API-DOC-55
 * @subtask  ST-RDX01-006-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSubjectRequestsRepository } from './database';
import type { SubjectRequestRow } from './contract';

describeWithDatabase('PrismaSubjectRequestsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaSubjectRequestsRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const row = (tenantId: string, at: string): SubjectRequestRow => ({ id: randomUUID(), tenantId, kind: 'erasure', status: 'completed', reference: 'Ticket 1', purpose: null, identifierLength: 12, receivedAt: new Date(at), dueAt: new Date('2027-02-01T00:00:00Z'), completedAt: new Date(at), documentsScanned: 4, documentsMatched: 1, occurrences: 2, versionsMade: 1, truncated: false, failure: null, results: [{ documentId: randomUUID(), title: 'Doc', version: 1, occurrences: 2, pages: [1, 3], newVersion: 2 }], createdBy: actor });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Requests ${n} ${randomUUID()}`, shortCode: `K${randomUUID().slice(0, 8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaSubjectRequestsRepository(db);
  });
  afterAll(async () => {
    await db.subjectRequest.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('keeps a request with its results and reads it back for the own tenant only (AC-RDX-27, AC-SEC-RDX-01)', async () => {
    const saved = await repo.save(row(t1, '2026-12-26T10:00:00Z'));
    const back = await repo.find(t1, saved.id);
    expect(back).toMatchObject({ id: saved.id, kind: 'erasure', status: 'completed', identifierLength: 12, documentsMatched: 1, versionsMade: 1 });
    expect(back?.results[0]).toMatchObject({ occurrences: 2, pages: [1, 3], newVersion: 2 });
    expect(await repo.find(t2, saved.id)).toBeUndefined();
  });
  it('lists the newest first and only the own tenant', async () => {
    const older = await repo.save(row(t1, '2026-12-25T10:00:00Z'));
    await repo.save(row(t2, '2026-12-26T11:00:00Z'));
    const mine = await repo.list(t1);
    expect(mine).toHaveLength(2);
    expect(mine[1].id).toBe(older.id);
    expect((await repo.list(t2))).toHaveLength(1);
  });
});
