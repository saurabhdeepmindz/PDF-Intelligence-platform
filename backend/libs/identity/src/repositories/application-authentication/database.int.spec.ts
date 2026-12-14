/**
 * @file    database.int.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the application key repository against a real PostgreSQL. In plain words: these tests prove a key is saved with a hash only, found by its public identifier, and that its use is noted.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-007-S04
 * @story    US-IDN01-007
 * @ac       AC-IDN-01, AC-IDN-02, AC-SEC-LGN-01-01, AC-SEC-LGN-01-02
 * @contract API-ACC-17
 * @subtask  ST-IDN01-007-BE-03
 */

import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { hashSecret } from '../../application-authentication-rules';
import { PrismaApplicationKeysRepository } from './database';

describeWithDatabase('PrismaApplicationKeysRepository', () => {
  let db: PrismaClient;
  let repo: PrismaApplicationKeysRepository;
  let tenantId: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000ad';
  const unique = () => `app-${Math.random().toString(36).slice(2, 12)}`;

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    tenantId = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Keys app ${Math.random()}`, shortCode: `A${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    repo = new PrismaApplicationKeysRepository(db);
  });
  afterAll(async () => {
    await db.applicationKey.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('finds nothing for an unknown key identifier', async () => {
    expect(await repo.findByKeyId(unique())).toBeUndefined();
  });

  it('saves a key with a hash only and reads it back by its public identifier', async () => {
    const keyId = unique();
    const hash = hashSecret('a-long-enough-secret-1234');
    const saved = await repo.save({ tenantId, keyId, name: 'Reader app', secretHash: hash, allowedOperations: ['docs.read'], expiresAt: new Date('2027-01-01T00:00:00Z'), actorId: actor });
    expect(saved).toMatchObject({ tenantId, keyId, name: 'Reader app', allowedOperations: ['docs.read'] });
    const found = await repo.findByKeyId(keyId);
    expect(found?.secretHash).toBe(hash);
    expect(found?.revokedAt).toBeUndefined();
    expect(found?.expiresAt?.toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });

  it('refuses a stored value that is not a hash, and a second key with the same identifier', async () => {
    const keyId = unique();
    await expect(repo.save({ tenantId, keyId, name: 'Plain', secretHash: 'plain-secret-text', actorId: actor })).rejects.toThrow();
    await repo.save({ tenantId, keyId, name: 'One', secretHash: hashSecret('a-long-enough-secret-1234'), actorId: actor });
    await expect(repo.save({ tenantId, keyId, name: 'Two', secretHash: hashSecret('a-long-enough-secret-1234'), actorId: actor })).rejects.toThrow();
  });

  it('notes the use of a key', async () => {
    const keyId = unique();
    await repo.save({ tenantId, keyId, name: 'Used', secretHash: hashSecret('a-long-enough-secret-1234'), actorId: actor });
    const at = new Date('2026-12-14T10:00:00Z');
    await repo.touch(keyId, at);
    expect((await repo.findByKeyId(keyId))?.lastUsedAt?.toISOString()).toBe(at.toISOString());
  });
});
