/**
 * @file    database.int.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Database tests of the security settings. In plain words: these tests prove one row per tenant is saved and read back, defaults when none, and that the database refuses a sign-in that is switched on half set or out of range.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-008-S02
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-02
 * @subtask  ST-IDN01-008-BE-03
 */

import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSecuritySettingsRepository } from './database';

describeWithDatabase('PrismaSecuritySettingsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaSecuritySettingsRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000b1';
  const on = { ssoMethod: 'oidc' as const, issuer: 'https://idp.example.org', audience: 'pdf', jwksUri: 'https://idp.example.org/keys', accessTokenMinutes: 20, sessionMaxHours: 6, allowedNetworks: [] };

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async () => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Sec ${Math.random()}`, shortCode: `S${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    [t1, t2] = [await make(), await make()];
    repo = new PrismaSecuritySettingsRepository(db);
  });
  afterAll(async () => {
    await db.securitySetting.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('gives the defaults when nothing is saved, then saves and updates one row per tenant', async () => {
    expect(await repo.read(t1)).toEqual({ ssoMethod: 'none', accessTokenMinutes: 15, sessionMaxHours: 8, allowedNetworks: [] });
    expect(await repo.inTransaction((tx) => repo.save(tx, t1, on, actor))).toEqual(on);
    expect(await repo.inTransaction((tx) => repo.save(tx, t1, { ...on, sessionMaxHours: 2 }, actor))).toMatchObject({ sessionMaxHours: 2 });
    expect(await repo.inTransaction((tx) => repo.save(tx, t1, { ...on, allowedNetworks: ['10.0.0.0/8', '2001:db8::/32'] }, actor))).toMatchObject({ allowedNetworks: ['10.0.0.0/8', '2001:db8::/32'] });
    expect((await repo.read(t2)).ssoMethod).toBe('none');
    expect(await db.securitySetting.count({ where: { tenantId: t1 } })).toBe(1);
  });

  it('the database refuses a half set sign-in, values out of range and an unknown tenant', async () => {
    await expect(repo.inTransaction((tx) => repo.save(tx, t2, { ssoMethod: 'oidc', accessTokenMinutes: 15, sessionMaxHours: 8, allowedNetworks: [] }, actor))).rejects.toThrow();
    await expect(repo.inTransaction((tx) => repo.save(tx, t2, { ssoMethod: 'none', accessTokenMinutes: 999, sessionMaxHours: 8, allowedNetworks: [] }, actor))).rejects.toThrow();
    await expect(repo.inTransaction((tx) => repo.save(tx, '00000000-0000-4000-8000-0000000009dd', { ssoMethod: 'none', accessTokenMinutes: 15, sessionMaxHours: 8, allowedNetworks: [] }, actor))).rejects.toThrow();
    expect((await repo.read(t2)).ssoMethod).toBe('none');
  });
});
