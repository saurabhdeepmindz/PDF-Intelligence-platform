/**
 * @file    database.int.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Database tests of the host role map. In plain words: these tests prove the map is stored per tenant, replaced as a whole, that case-variant duplicates are refused by the database and that a failed replace leaves the old map.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-011-S02, S03
 * @story    US-IDN01-011
 * @ac       AC-IDN-13, AC-IDN-14
 * @subtask  ST-IDN01-011-BE-03
 */

import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { STANDARD_ROLES } from '../../rbac-rules';
import { PrismaHostRoleMapRepository } from './database';

describeWithDatabase('PrismaHostRoleMapRepository', () => {
  let db: PrismaClient;
  let repo: PrismaHostRoleMapRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000af';
  const [reviewer, viewer] = [STANDARD_ROLES[2].id, STANDARD_ROLES[4].id];

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async () => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Map ${Math.random()}`, shortCode: `M${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    [t1, t2] = [await make(), await make()];
    repo = new PrismaHostRoleMapRepository(db);
  });
  afterAll(async () => {
    await db.hostRoleMapping.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('starts empty; stores a map per tenant and reads it grouped and ordered', async () => {
    expect(await repo.read(t1)).toEqual([]);
    await repo.inTransaction((tx) => repo.replace(tx, t1, [{ hostRole: 'Reader', roleIds: [viewer] }, { hostRole: 'Editor', roleIds: [reviewer, viewer].sort() }], actor));
    expect(await repo.read(t1)).toEqual([{ hostRole: 'Editor', roleIds: [reviewer, viewer].sort() }, { hostRole: 'Reader', roleIds: [viewer] }]);
    expect(await repo.read(t2)).toEqual([]);
  });

  it('replaces the whole map; an empty list clears it', async () => {
    await repo.inTransaction((tx) => repo.replace(tx, t1, [{ hostRole: 'Only', roleIds: [viewer] }], actor));
    expect((await repo.read(t1)).map((e) => e.hostRole)).toEqual(['Only']);
    await repo.inTransaction((tx) => repo.replace(tx, t1, [], actor));
    expect(await repo.read(t1)).toEqual([]);
  });

  it('a host role repeated in another letter case is refused and the old map stays (all rows or none)', async () => {
    await repo.inTransaction((tx) => repo.replace(tx, t2, [{ hostRole: 'Keep', roleIds: [viewer] }], actor));
    await expect(repo.inTransaction((tx) => repo.replace(tx, t2, [{ hostRole: 'Dup', roleIds: [viewer] }, { hostRole: 'dup', roleIds: [viewer] }], actor))).rejects.toThrow();
    expect((await repo.read(t2)).map((e) => e.hostRole)).toEqual(['Keep']);
  });

  it('a role that does not exist is refused by the database', async () => {
    await expect(repo.inTransaction((tx) => repo.replace(tx, t1, [{ hostRole: 'Ghost', roleIds: ['00000000-0000-4000-8000-0000000009ee'] }], actor))).rejects.toThrow();
    expect(await repo.read(t1)).toEqual([]);
  });
});
