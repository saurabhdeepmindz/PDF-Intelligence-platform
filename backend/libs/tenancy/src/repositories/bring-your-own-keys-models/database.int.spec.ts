/**
 * @file    database.int.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the key reference repository against a real PostgreSQL. In plain words: these tests prove a reference row is made, replaced, read back and removed, and that one data key and several provider keys live side by side.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-TEN01-009
 * @subtask  ST-TEN01-009-BE-03
 * @tc       TC-TEN01-009-S04
 * @ac       AC-TEN-15, AC-TEN-16
 */

import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaTenantKeysRepository } from './database';

describeWithDatabase('PrismaTenantKeysRepository', () => {
  let db: PrismaClient;
  let tenants: PrismaTenantOnboardingRepository;
  let repo: PrismaTenantKeysRepository;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000ac';
  const newTenant = () => tenants.inTransaction((tx) => tenants.save(tx, {
    name: `Keys tenant ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor,
  }));

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    tenants = new PrismaTenantOnboardingRepository(db);
    repo = new PrismaTenantKeysRepository(db);
  });
  afterAll(async () => {
    await db.tenantKey.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('finds nothing for a tenant without a customer key', async () => {
    const t = await newTenant();
    expect(await repo.find(t.id, 'data', undefined)).toBeUndefined();
  });

  it('saves a reference, replaces it as a rotation, and removes it', async () => {
    const t = await newTenant();
    const first = await tenants.inTransaction((tx) => repo.save(tx, { tenantId: t.id, purpose: 'data', keyRef: 'kms-0001', rotated: false, actorId: actor }));
    expect(first).toMatchObject({ keyRef: 'kms-0001', origin: 'customer' });
    expect(first.rotatedAt).toBeUndefined();
    const second = await tenants.inTransaction((tx) => repo.save(tx, { tenantId: t.id, purpose: 'data', keyRef: 'kms-0002', rotated: true, actorId: actor }));
    expect(second.keyRef).toBe('kms-0002');
    expect(second.rotatedAt).toBeInstanceOf(Date);
    expect((await repo.find(t.id, 'data', undefined))?.keyRef).toBe('kms-0002');
    await tenants.inTransaction((tx) => repo.remove(tx, t.id, 'data', undefined));
    expect(await repo.find(t.id, 'data', undefined)).toBeUndefined();
  });

  it('keeps one provider key per provider next to the data key', async () => {
    const t = await newTenant();
    await tenants.inTransaction(async (tx) => {
      await repo.save(tx, { tenantId: t.id, purpose: 'data', keyRef: 'kms-d', rotated: false, actorId: actor });
      await repo.save(tx, { tenantId: t.id, purpose: 'provider', provider: 'openai', keyRef: 'kms-o', rotated: false, actorId: actor });
      await repo.save(tx, { tenantId: t.id, purpose: 'provider', provider: 'anthropic', keyRef: 'kms-a', rotated: false, actorId: actor });
    });
    expect((await repo.find(t.id, 'provider', 'openai'))?.keyRef).toBe('kms-o');
    expect((await repo.find(t.id, 'provider', 'anthropic'))?.keyRef).toBe('kms-a');
    expect((await repo.find(t.id, 'data', undefined))?.keyRef).toBe('kms-d');
  });

  it('a transaction that fails leaves no reference behind', async () => {
    const t = await newTenant();
    await expect(tenants.inTransaction(async (tx) => {
      await repo.save(tx, { tenantId: t.id, purpose: 'data', keyRef: 'kms-x', rotated: false, actorId: actor });
      throw new Error('AUDIT_DOWN');
    })).rejects.toThrow('AUDIT_DOWN');
    expect(await repo.find(t.id, 'data', undefined)).toBeUndefined();
  });
});
