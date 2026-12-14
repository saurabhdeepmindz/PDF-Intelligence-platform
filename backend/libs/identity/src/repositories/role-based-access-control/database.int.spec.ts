/**
 * @file    database.int.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the user and role repository against a real PostgreSQL. In plain words: these tests prove roles and users are kept apart by tenant, a role name is unique in a tenant, deleting a role removes it from its holders, and a failed transaction leaves nothing.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-009-S02, S03, S04
 * @story    US-IDN01-009
 * @ac       AC-IDN-06, AC-IDN-08, AC-SEC-PADM-07-02
 * @subtask  ST-IDN01-009-BE-03
 */

import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { STANDARD_ROLES } from '../../rbac-rules';
import { PrismaRoleBasedAccessControlRepository } from './database';

describeWithDatabase('PrismaRoleBasedAccessControlRepository', () => {
  let db: PrismaClient;
  let repo: PrismaRoleBasedAccessControlRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000ae';
  const viewer = STANDARD_ROLES[4].id;
  const mail = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}@rbac.test`;

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async () => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Rbac ${Math.random()}`, shortCode: `R${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    [t1, t2] = [await make(), await make()];
    repo = new PrismaRoleBasedAccessControlRepository(db);
  });
  afterAll(async () => {
    await db.userRole.deleteMany({ where: { createdBy: actor } });
    await db.user.deleteMany({ where: { createdBy: actor } });
    await db.role.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('holds the six standard roles, visible to every tenant', async () => {
    const roles = await repo.listRoles(t1);
    expect(roles.filter((r) => r.standard).map((r) => r.name)).toEqual(expect.arrayContaining(['Platform Admin', 'Tenant Admin', 'Reviewer', 'Publisher', 'Viewer', 'Contributor']));
    expect(await repo.findRole(t2, viewer)).toMatchObject({ name: 'Viewer', standard: true });
  });

  it('keeps custom roles inside their tenant; a name is unique per tenant and not a standard name', async () => {
    const r = await repo.inTransaction((tx) => repo.saveRole(tx, { tenantId: t1, name: 'Auditor', rights: ['audit:read'], actorId: actor }));
    expect(r).toMatchObject({ name: 'Auditor', standard: false, tenantId: t1, rights: ['audit:read'] });
    expect(await repo.findRole(t2, r.id)).toBeUndefined();
    expect((await repo.listRoles(t2)).some((x) => x.id === r.id)).toBe(false);
    await expect(repo.inTransaction((tx) => repo.saveRole(tx, { tenantId: t1, name: 'AUDITOR', rights: ['audit:read'], actorId: actor }))).rejects.toThrow('ROLE_NAME_TAKEN');
    await expect(repo.inTransaction((tx) => repo.saveRole(tx, { tenantId: t2, name: 'Auditor', rights: ['audit:read'], actorId: actor }))).resolves.toBeDefined();
    await expect(repo.inTransaction((tx) => repo.saveRole(tx, { id: r.id, tenantId: t2, name: 'Hijack', actorId: actor }))).rejects.toThrow('ROLE_NOT_FOUND');
    await expect(repo.inTransaction((tx) => repo.saveRole(tx, { id: viewer, tenantId: t1, name: 'Looker', actorId: actor }))).rejects.toThrow('ROLE_NOT_FOUND');
  });

  it('gives a user roles, lists users in a stable order and keeps users apart by tenant', async () => {
    const a = await repo.saveUser({ tenantId: t1, email: mail('ann'), actorId: actor });
    await repo.saveUser({ tenantId: t2, email: mail('bob'), actorId: actor });
    const next = await repo.inTransaction((tx) => repo.setUserRoles(tx, t1, a.id, [viewer], actor));
    expect(next.roleIds).toEqual([viewer]);
    expect(await repo.findUser(t2, a.id)).toBeUndefined();
    await expect(repo.inTransaction((tx) => repo.setUserRoles(tx, t2, a.id, [viewer], actor))).rejects.toThrow('USER_NOT_FOUND');
    const all = await repo.listUsers({ tenantId: t1, limit: 100 });
    expect(all.items.every((u) => u.tenantId === t1)).toBe(true);
    expect(await repo.countActiveHolders(t1, viewer, '00000000-0000-4000-8000-0000000000ff')).toBeGreaterThanOrEqual(1);
    expect(await repo.countActiveHolders(t1, viewer, a.id)).toBe(0);
  });

  it('pages users with a cursor and refuses a broken cursor', async () => {
    const t = (await db.tenant.findFirstOrThrow({ where: { id: t1 } })).id;
    for (let i = 0; i < 3; i += 1) await repo.saveUser({ tenantId: t, email: mail(`p${i}`), actorId: actor });
    const first = await repo.listUsers({ tenantId: t, limit: 2 });
    expect(first.items).toHaveLength(2);
    const second = await repo.listUsers({ tenantId: t, limit: 100, cursor: first.nextCursor });
    expect(second.items.map((u) => u.id)).not.toContain(first.items[0].id);
    await expect(repo.listUsers({ tenantId: t, limit: 2, cursor: 'bad-cursor!' })).rejects.toThrow('CURSOR_INVALID');
  });

  it('deleting a custom role returns its holders and removes it from them; an e-mail is unique per tenant', async () => {
    const role = await repo.inTransaction((tx) => repo.saveRole(tx, { tenantId: t1, name: `Temp ${Math.random()}`.slice(0, 20), rights: ['audit:read'], actorId: actor }));
    const u = await repo.saveUser({ tenantId: t1, email: mail('del'), actorId: actor });
    await repo.inTransaction((tx) => repo.setUserRoles(tx, t1, u.id, [role.id, viewer], actor));
    expect(await repo.usersWithRole(t1, role.id)).toEqual([u.id]);
    const holders = await repo.inTransaction((tx) => repo.removeRole(tx, t1, role.id));
    expect(holders).toEqual([u.id]);
    expect((await repo.findUser(t1, u.id))?.roleIds).toEqual([viewer]);
    await expect(repo.inTransaction((tx) => repo.removeRole(tx, t1, role.id))).rejects.toThrow('ROLE_NOT_FOUND');
    await expect(repo.saveUser({ tenantId: t1, email: u.email.toUpperCase(), actorId: actor })).rejects.toThrow('USER_EMAIL_TAKEN');
  });

  it('a failed transaction leaves no role behind', async () => {
    const name = `Gone ${Math.random()}`.slice(0, 20);
    await expect(repo.inTransaction(async (tx) => { await repo.saveRole(tx, { tenantId: t1, name, rights: ['audit:read'], actorId: actor }); throw new Error('AUDIT_DOWN'); })).rejects.toThrow('AUDIT_DOWN');
    expect((await repo.listRoles(t1)).some((r) => r.name === name)).toBe(false);
  });
});
