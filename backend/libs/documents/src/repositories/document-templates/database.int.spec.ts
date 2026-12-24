/**
 * @file    database.int.spec.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Tests of the database store of templates. In plain words: a template is read back only by its own tenant, a name is used once per tenant and the list never mixes tenants.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/repositories/document-templates/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-05
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaTemplatesRepository } from './database';
import type { TemplateRow } from './contract';

describeWithDatabase('PrismaTemplatesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaTemplatesRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const row = (tenantId: string, name: string): TemplateRow => ({ id: randomUUID(), tenantId, name, kind: 'letter', body: 'Dear {{a}} {{b}}', placeholders: ['a', 'b'], createdBy: actor, createdAt: new Date('2026-12-25T10:00:00Z') });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Templates ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaTemplatesRepository(db);
  });
  afterAll(async () => {
    await db.documentTemplate.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('keeps a template and reads it back with its blanks (AC-GEN-15)', async () => {
    const saved = await repo.save({ ...row(t1, 'Offer'), description: 'd' });
    expect(await repo.find(t1, saved.id)).toMatchObject({ id: saved.id, name: 'Offer', kind: 'letter', placeholders: ['a', 'b'], description: 'd', createdBy: actor });
    expect((await repo.find(t1, (await repo.save(row(t1, 'Plain'))).id))?.description).toBeUndefined();
  });
  it('never reads a template through another tenant or a bad identifier (AC-GEN-16)', async () => {
    const saved = await repo.save(row(t1, 'Walled'));
    expect(await repo.find(t2, saved.id)).toBeUndefined();
    expect(await repo.find(t1, 'x')).toBeUndefined();
    expect(await repo.findByName(t2, 'Walled')).toBeUndefined();
    expect((await repo.findByName(t1, 'Walled'))?.id).toBe(saved.id);
  });
  it('uses a name once per tenant and lists by name for the tenant only', async () => {
    await repo.save(row(t2, 'Zed'));
    await repo.save(row(t2, 'Alpha'));
    await expect(repo.save(row(t2, 'Alpha'))).rejects.toMatchObject({ message: 'VALIDATION_FAILED', fields: [{ field: 'name' }] });
    expect((await repo.list(t2)).map((r) => r.name)).toEqual(['Alpha', 'Zed']);
  });
});
