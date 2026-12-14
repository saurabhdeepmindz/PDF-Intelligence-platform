/**
 * @file    database.int.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the settings repository against a real PostgreSQL. In plain words: these tests prove a settings row is made and read back, that a change and a name change share one transaction, and that hostile text is stored as plain text.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-TEN01-006
 * @subtask  ST-TEN01-006-BE-03
 * @tc       TC-TEN01-006-S03, S04
 * @ac       AC-TEN-07, AC-SEC-PADM-05-03
 */

import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PLATFORM_DEFAULTS } from '../../tenant-settings-rules';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaTenantSettingsRepository } from './database';

describeWithDatabase('PrismaTenantSettingsRepository', () => {
  let db: PrismaClient;
  let tenants: PrismaTenantOnboardingRepository;
  let repo: PrismaTenantSettingsRepository;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000ab';
  const newTenant = () => tenants.inTransaction((tx) => tenants.save(tx, {
    name: `Settings tenant ${Math.random()}`, shortCode: `S${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor,
  }));

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    tenants = new PrismaTenantOnboardingRepository(db);
    repo = new PrismaTenantSettingsRepository(db);
  });
  afterAll(async () => {
    await db.tenantSettings.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('finds nothing for a tenant that never changed a setting', async () => {
    const t = await newTenant();
    expect(await repo.find(t.id)).toBeUndefined();
  });

  it('saves a row and reads the values and the chosen list back; a second save replaces it', async () => {
    const t = await newTenant();
    const values = { ...PLATFORM_DEFAULTS, max_console_users: 12, product_name: 'Alpha Reader' };
    const saved = await tenants.inTransaction((tx) => repo.save(tx, { tenantId: t.id, values, chosen: ['max_console_users', 'product_name'], actorId: actor }));
    expect(saved.values).toMatchObject({ max_console_users: 12, product_name: 'Alpha Reader', document_retention_years: 7 });
    expect(saved.chosen).toEqual(['max_console_users', 'product_name']);
    await tenants.inTransaction((tx) => repo.save(tx, { tenantId: t.id, values: { ...values, max_console_users: 20 }, chosen: ['max_console_users'], actorId: actor }));
    const again = await repo.find(t.id);
    expect(again?.values.max_console_users).toBe(20);
    expect(again?.chosen).toEqual(['max_console_users']);
    expect(await db.tenantSettings.count({ where: { tenantId: t.id } })).toBe(1);
  });

  it('S03: quotes and statement separators are stored as plain text and nothing else changes', async () => {
    const t = await newTenant();
    const hostile = "x'); DROP TABLE tenant_settings;--";
    await tenants.inTransaction((tx) => repo.save(tx, { tenantId: t.id, values: { ...PLATFORM_DEFAULTS, product_name: hostile }, chosen: ['product_name'], actorId: actor }));
    expect((await repo.find(t.id))?.values.product_name).toBe(hostile);
    expect(await db.tenantSettings.count()).toBeGreaterThan(0);
  });

  it('S04: a failure after the settings write undoes the settings and the tenant change together', async () => {
    const t = await newTenant();
    await expect(tenants.inTransaction(async (tx) => {
      await repo.save(tx, { tenantId: t.id, values: { ...PLATFORM_DEFAULTS, max_console_users: 3 }, chosen: ['max_console_users'], actorId: actor });
      await tenants.save(tx, { id: t.id, name: 'Renamed in the same transaction', actorId: actor });
      throw new Error('AUDIT_DOWN');
    })).rejects.toThrow('AUDIT_DOWN');
    expect(await repo.find(t.id)).toBeUndefined();
    expect((await tenants.find(t.id))?.name).toBe(t.name);
  });

  it('refuses a row for a tenant that does not exist', async () => {
    await expect(tenants.inTransaction((tx) => repo.save(tx, { tenantId: '00000000-0000-4000-8000-00000000fff1', values: PLATFORM_DEFAULTS, chosen: [], actorId: actor }))).rejects.toThrow();
  });

  it('keeps the private models setting, and a row saved without it reads as no', async () => {
    const t = await newTenant();
    const saved = await tenants.inTransaction((tx) => repo.save(tx, { tenantId: t.id, values: { ...PLATFORM_DEFAULTS, ai_private_models_only: true }, chosen: ['ai_private_models_only'], actorId: actor }));
    expect(saved.values.ai_private_models_only).toBe(true);
    expect((await repo.find(t.id))?.values.ai_private_models_only).toBe(true);
    await db.tenantSettings.update({ where: { tenantId: t.id }, data: { limits: { max_console_users: 5, max_documents_per_month: 5 } } });
    expect((await repo.find(t.id))?.values.ai_private_models_only).toBe(false);
  });
});
