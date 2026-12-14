/**
 * @file    database.int.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the workspace repository against a real PostgreSQL. In plain words: these tests prove rows are kept per tenant, names are unique under one parent, the hierarchy is enforced by the database too, and a failed change leaves nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-007-S02, S04
 * @story    US-TEN01-007
 * @ac       AC-TEN-08, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
 * @contract API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17
 * @subtask  ST-TEN01-007-BE-03
 */

import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaSubTenantsWorkspacesRepository } from './database';

describeWithDatabase('PrismaSubTenantsWorkspacesRepository', () => {
  let db: PrismaClient;
  let tenants: PrismaTenantOnboardingRepository;
  let repo: PrismaSubTenantsWorkspacesRepository;
  const planId = '00000000-0000-4000-8000-000000000004';
  const actor = '00000000-0000-4000-8000-0000000000ac';
  const newTenant = () => tenants.inTransaction((tx) => tenants.save(tx, {
    name: `Workspace tenant ${Math.random()}`, shortCode: `W${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor,
  }));
  const make = (tenantId: string, name: string, kind: 'organisation' | 'department' | 'project', parentId?: string) =>
    repo.inTransaction((tx) => repo.save(tx, { tenantId, name, kind, parentId, actorId: actor }));

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'workspace-plan', name: 'Workspace plan' } });
    tenants = new PrismaTenantOnboardingRepository(db);
    repo = new PrismaSubTenantsWorkspacesRepository(db);
  });
  afterAll(async () => {
    await db.workspace.deleteMany({ where: { createdBy: actor, kind: 'project' } });
    await db.workspace.deleteMany({ where: { createdBy: actor, kind: 'department' } });
    await db.workspace.deleteMany({ where: { createdBy: actor, kind: 'organisation' } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('saves a tree and finds each row only under its own tenant', async () => {
    const t1 = await newTenant(); const t2 = await newTenant();
    const o = await make(t1.id, 'Group', 'organisation');
    const d = await make(t1.id, 'Radiology', 'department', o.id);
    expect(await repo.find(t1.id, d.id)).toMatchObject({ name: 'Radiology', parentId: o.id, kind: 'department' });
    expect(await repo.find(t2.id, d.id)).toBeUndefined();
    expect(await repo.childCount(t1.id, o.id)).toBe(1);
    expect((await repo.list({ tenantId: t2.id, limit: 10 })).items).toEqual([]);
  });

  it('pages in a stable order with a cursor', async () => {
    const t = await newTenant();
    for (const n of ['Aa', 'Bb', 'Cc']) await make(t.id, n, 'organisation');
    const first = await repo.list({ tenantId: t.id, limit: 2 });
    const next = await repo.list({ tenantId: t.id, limit: 2, cursor: first.nextCursor });
    expect([...first.items, ...next.items].map((w) => w.name)).toEqual(['Aa', 'Bb', 'Cc']);
    expect(next.nextCursor).toBeUndefined();
    await expect(repo.list({ tenantId: t.id, limit: 2, cursor: 'bad' })).rejects.toThrow('CURSOR_INVALID');
  });

  it('S02: a name is unique under one parent whatever its letter case, including among organisations; elsewhere it may repeat', async () => {
    const t = await newTenant();
    const o = await make(t.id, 'Group', 'organisation');
    await expect(make(t.id, 'GROUP', 'organisation')).rejects.toThrow('WORKSPACE_NAME_TAKEN');
    await make(t.id, 'Radiology', 'department', o.id);
    await expect(make(t.id, 'radiology', 'department', o.id)).rejects.toThrow('WORKSPACE_NAME_TAKEN');
    const o2 = await make(t.id, 'Other group', 'organisation');
    await make(t.id, 'Radiology', 'department', o2.id);
    const t2 = await newTenant();
    await make(t2.id, 'Group', 'organisation');
  });

  it('the database refuses an organisation with a parent and a department without one', async () => {
    const t = await newTenant();
    const o = await make(t.id, 'Group', 'organisation');
    await expect(make(t.id, 'Bad org', 'organisation', o.id)).rejects.toThrow();
    await expect(make(t.id, 'Bad dept', 'department')).rejects.toThrow();
  });

  it('renames inside the tenant only; deletes a leaf; refuses to delete a workspace with children', async () => {
    const t1 = await newTenant(); const t2 = await newTenant();
    const o = await make(t1.id, 'Group', 'organisation');
    const d = await make(t1.id, 'Radiology', 'department', o.id);
    await expect(repo.inTransaction((tx) => repo.save(tx, { id: o.id, tenantId: t2.id, name: 'Stolen', actorId: actor }))).rejects.toThrow('WORKSPACE_NOT_FOUND');
    const renamed = await repo.inTransaction((tx) => repo.save(tx, { id: o.id, tenantId: t1.id, name: 'Holdings', actorId: actor }));
    expect(renamed.name).toBe('Holdings');
    await expect(repo.inTransaction((tx) => repo.remove(tx, t1.id, o.id))).rejects.toThrow('WORKSPACE_NOT_EMPTY');
    await expect(repo.inTransaction((tx) => repo.remove(tx, t2.id, d.id))).rejects.toThrow('WORKSPACE_NOT_FOUND');
    await repo.inTransaction((tx) => repo.remove(tx, t1.id, d.id));
    expect(await repo.find(t1.id, d.id)).toBeUndefined();
  });

  it('S03 / S04: hostile text is stored as plain text; a failure after the first write undoes it', async () => {
    const t = await newTenant();
    const hostile = "x'); DROP TABLE workspaces;--";
    expect((await make(t.id, hostile, 'organisation')).name).toBe(hostile);
    await expect(repo.inTransaction(async (tx) => {
      await repo.save(tx, { tenantId: t.id, name: 'Will vanish', kind: 'organisation', actorId: actor });
      throw new Error('AUDIT_DOWN');
    })).rejects.toThrow('AUDIT_DOWN');
    expect((await repo.list({ tenantId: t.id, limit: 10 })).items.map((w) => w.name)).toEqual([hostile]);
  });
});
