/**
 * @file    role-based-access-control.service.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the user and role rules. In plain words: these tests prove roles and users stay inside one tenant, that nobody can give a right they do not hold, that a tenant keeps one Tenant Admin, that a change ends the user's open sessions, and that every change and refusal is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-009-S01 to S05, J01
 * @story    US-IDN01-009
 * @ac       AC-IDN-06, AC-IDN-07, AC-IDN-08, AC-SEC-IDN-05, AC-SEC-PADM-07-01 to AC-SEC-PADM-07-05
 * @contract API-ACC-01, API-ACC-02, API-ACC-03, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07
 * @subtask  ST-IDN01-009-BE-02
 */

import { RequestValidator } from '@pdf/security';
import { STANDARD_ROLES, TENANT_ADMIN_ROLE_ID } from '../rbac-rules';
import { InMemoryRbacRepository, InMemoryUserSessions } from '../testing/in-memory-rbac';
import { RoleBasedAccessControlService } from './role-based-access-control.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA1 = { userId: 'u-ta1', tenantId: T1, sessionId: 's1', role: 'A4' };
const PLATFORM = { userId: 'u-admin', tenantId: 'platform', sessionId: 's0', role: 'A3' };
const VIEWER = STANDARD_ROLES[4].id;
const REVIEWER = STANDARD_ROLES[2].id;
const PLATFORM_ROLE = STANDARD_ROLES[0].id;

async function build(opts: { auditDown?: boolean; status?: string } = {}) {
  const repo = new InMemoryRbacRepository();
  const sessions = new InMemoryUserSessions();
  const rows: Record<string, unknown>[] = [];
  let down = false;
  const audit = { write: async (e: Record<string, unknown>) => { if (down) throw new Error('AUDIT_DOWN'); rows.push(e); } };
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const tenants = { statusOf: async (id: string) => (id === T1 || id === T2 ? opts.status ?? 'active' : undefined) };
  const service = new RoleBasedAccessControlService(repo, tenants, sessions, new RequestValidator(), audit as never, idem);
  const admin = await repo.saveUser({ tenantId: T1, email: 'admin@a.test', actorId: 'x' });
  const ann = await repo.saveUser({ tenantId: T1, email: 'ann@a.test', actorId: 'x' });
  const bob = await repo.saveUser({ tenantId: T2, email: 'bob@b.test', actorId: 'x' });
  await repo.inTransaction((tx) => repo.setUserRoles(tx, T1, admin.id, [TENANT_ADMIN_ROLE_ID], 'x'));
  down = opts.auditDown ?? false;
  return { service, repo, sessions, rows, admin, ann, bob };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fields = (p: Promise<unknown>) => p.then(() => [] as string[], (e: { fields?: { field: string }[]; message: string }) => e.fields?.map((f) => f.field) ?? [e.message]);

describe('RoleBasedAccessControlService', () => {
  it('API-ACC-04: lists the six standard roles and only the tenant\'s own custom roles', async () => {
    const b = await build();
    await b.service.createRole(TA1, { name: 'Auditor', rights: ['audit:read'] });
    const roles = await b.service.listRoles(TA1);
    expect(roles.filter((r) => r.standard).map((r) => r.name)).toEqual(['Platform Admin', 'Tenant Admin', 'Reviewer', 'Publisher', 'Viewer', 'Contributor']);
    expect(roles.filter((r) => !r.standard).map((r) => r.name)).toEqual(['Auditor']);
    expect((await b.service.listRoles({ ...TA1, tenantId: T2, userId: 'u-ta2' })).some((r) => r.name === 'Auditor')).toBe(false);
  });
  it('AC-IDN-06 / AC-IDN-08: creates a custom role from the available rights and records it', async () => {
    const b = await build();
    const r = await b.service.createRole(TA1, { name: 'Auditor', rights: ['audit:read', 'documents:read'] });
    expect(r).toMatchObject({ name: 'Auditor', standard: false, tenantId: T1 });
    expect(b.rows.at(-1)).toMatchObject({ action: 'role.created', result: 'success', tenantId: T1, targetId: r.id });
  });
  it('refuses a role with a right that does not exist, an empty list, a repeat, a used name (also a standard name) and a bad name', async () => {
    const b = await build();
    expect(await fields(b.service.createRole(TA1, { name: 'X1', rights: ['audit:read', 'sky:fall'] }))).toEqual(['rights']);
    expect(await fields(b.service.createRole(TA1, { name: 'X1', rights: [] }))).toEqual(['rights']);
    expect(await fields(b.service.createRole(TA1, { name: 'X1', rights: ['audit:read', 'audit:read'] }))).toEqual(['rights']);
    expect(await fields(b.service.createRole(TA1, { name: 'viewer', rights: ['audit:read'] }))).toEqual(['name']);
    expect(await fields(b.service.createRole(TA1, { name: "x'; DROP TABLE roles;--", rights: ['audit:read'] }))).toEqual(['name']);
    expect(await fields(b.service.createRole(TA1, { name: 'Ok name', rights: 'audit:read' }))).toEqual(['rights']);
    expect(await fields(b.service.createRole(TA1, { name: 'Ok name', rights: ['audit:read'], extra: 1 }))).toEqual(['extra']);
    await b.service.createRole(TA1, { name: 'Auditor', rights: ['audit:read'] });
    expect(await fields(b.service.createRole(TA1, { name: 'AUDITOR', rights: ['audit:read'] }))).toEqual(['name']);
    expect((await b.service.createRole({ ...TA1, tenantId: T2, userId: 'u-ta2' }, { name: 'Auditor', rights: ['audit:read'] })).tenantId).toBe(T2);
  });
  it('AC-IDN-07: nobody gives a right they do not hold (new role, changed role, roles of a person)', async () => {
    const b = await build();
    const myRole = await b.service.createRole(TA1, { name: 'Small admin', rights: ['users:read', 'roles:manage', 'users:manage'] });
    await b.repo.inTransaction((tx) => b.repo.setUserRoles(tx, T1, b.ann.id, [myRole.id], 'x'));
    const ANN = { userId: b.ann.id, tenantId: T1, sessionId: 's9', role: 'A4' };
    expect(await fields(b.service.createRole(ANN, { name: 'Big', rights: ['documents:delete'] }))).toEqual(['rights']);
    expect(await fields(b.service.updateRole(ANN, { role_id: myRole.id }, { rights: ['users:read', 'audit:read'] }))).toEqual(['rights']);
    expect(await fields(b.service.setUserRoles(ANN, { user_id: b.admin.id }, { role_ids: [REVIEWER] }))).toEqual(['role_ids']);
    expect(await fields(b.service.setUserRoles(ANN, { user_id: b.admin.id }, { role_ids: [TENANT_ADMIN_ROLE_ID] }))).toEqual(['role_ids']);
    const cy = await b.repo.saveUser({ tenantId: T1, email: 'cy@a.test', actorId: 'x' });
    expect((await b.service.setUserRoles(ANN, { user_id: cy.id }, { role_ids: [myRole.id] })).roleIds).toEqual([myRole.id]);
    expect(b.rows.filter((r) => r.result === 'refused').length).toBeGreaterThanOrEqual(3);
  });
  it('a standard role is fixed; another tenant\'s role does not exist; a change needs a field', async () => {
    const b = await build();
    expect(await code(b.service.updateRole(TA1, { role_id: VIEWER }, { name: 'Looker' }))).toBe('STANDARD_ROLE_FIXED');
    expect(await code(b.service.deleteRole(TA1, { role_id: VIEWER }))).toBe('STANDARD_ROLE_FIXED');
    const other = await b.service.createRole({ ...TA1, tenantId: T2, userId: 'u-ta2' }, { name: 'Theirs', rights: ['audit:read'] });
    expect(await code(b.service.updateRole(TA1, { role_id: other.id }, { name: 'Mine' }))).toBe('ROLE_NOT_FOUND');
    expect(await code(b.service.deleteRole(TA1, { role_id: other.id }))).toBe('ROLE_NOT_FOUND');
    const own = await b.service.createRole(TA1, { name: 'Auditor', rights: ['audit:read'] });
    expect(await fields(b.service.updateRole(TA1, { role_id: own.id }, {}))).toEqual(['(body)']);
    expect(await fields(b.service.updateRole(TA1, { role_id: 'nope' }, { name: 'Zed' }))).toEqual(['role_id']);
  });
  it('AC-SEC-IDN-05: changing a role\'s rights or deleting it ends every open session of its holders; a rename does not', async () => {
    const b = await build();
    const role = await b.service.createRole(TA1, { name: 'Auditor', rights: ['audit:read'] });
    await b.service.setUserRoles(TA1, { user_id: b.ann.id }, { role_ids: [role.id] });
    b.sessions.ended.length = 0;
    await b.service.updateRole(TA1, { role_id: role.id }, { name: 'Audit reader' });
    expect(b.sessions.ended).toHaveLength(0);
    await b.service.updateRole(TA1, { role_id: role.id }, { rights: ['audit:read', 'documents:read'] });
    expect(b.sessions.ended).toEqual([{ tenantId: T1, userId: b.ann.id, actorId: 'u-ta1' }]);
    b.sessions.ended.length = 0;
    await b.service.deleteRole(TA1, { role_id: role.id });
    expect(b.sessions.ended).toHaveLength(1);
    expect((await b.service.getUser(TA1, { user_id: b.ann.id })).roleIds).toEqual([]);
    expect(b.rows.at(-1)).toMatchObject({ action: 'role.deleted', result: 'success' });
  });
  it('API-ACC-01 / 02: lists and reads users of the tenant only', async () => {
    const b = await build();
    const page = await b.service.listUsers(TA1, { limit: 1 });
    expect(page.items).toHaveLength(1);
    expect(page.nextCursor).toBeDefined();
    const rest = await b.service.listUsers(TA1, { limit: 5, cursor: page.nextCursor });
    expect([...page.items, ...rest.items].map((u) => u.email).sort()).toEqual(['admin@a.test', 'ann@a.test']);
    expect(await code(b.service.getUser(TA1, { user_id: b.bob.id }))).toBe('USER_NOT_FOUND');
    expect(await fields(b.service.listUsers(TA1, { limit: 0 }))).toEqual(['limit']);
    expect(await fields(b.service.listUsers(TA1, { status: 'gone' }))).toEqual(['status']);
  });
  it('J01 / API-ACC-03: gives a person roles, records old and new, and ends their open sessions', async () => {
    const b = await build();
    const u = await b.service.setUserRoles(TA1, { user_id: b.ann.id }, { role_ids: [VIEWER, REVIEWER] });
    expect(u.roleIds.sort()).toEqual([VIEWER, REVIEWER].sort());
    expect(b.rows.at(-1)).toMatchObject({ action: 'user.roles_set', result: 'success', targetId: b.ann.id });
    expect(b.sessions.ended).toEqual([{ tenantId: T1, userId: b.ann.id, actorId: 'u-ta1' }]);
    b.sessions.ended.length = 0;
    await b.service.setUserRoles(TA1, { user_id: b.ann.id }, { role_ids: [REVIEWER, VIEWER] });
    expect(b.sessions.ended).toHaveLength(0);
  });
  it('refuses a platform role, an unknown role, another tenant\'s user and bad lists; the tenant keeps one Tenant Admin', async () => {
    const b = await build();
    expect(await fields(b.service.setUserRoles(TA1, { user_id: b.ann.id }, { role_ids: [PLATFORM_ROLE] }))).toEqual(['role_ids']);
    expect(await fields(b.service.setUserRoles(TA1, { user_id: b.ann.id }, { role_ids: ['00000000-0000-4000-8000-0000000009ff'] }))).toEqual(['role_ids']);
    expect(await code(b.service.setUserRoles(TA1, { user_id: b.bob.id }, { role_ids: [VIEWER] }))).toBe('USER_NOT_FOUND');
    expect(await fields(b.service.setUserRoles(TA1, { user_id: b.ann.id }, { role_ids: 'x' }))).toEqual(['role_ids']);
    expect(await fields(b.service.setUserRoles(TA1, { user_id: b.ann.id }, {}))).toEqual(['role_ids']);
    expect(await fields(b.service.setUserRoles(TA1, { user_id: b.admin.id }, { role_ids: [VIEWER] }))).toEqual(['role_ids']);
    await b.service.setUserRoles(TA1, { user_id: b.ann.id }, { role_ids: [TENANT_ADMIN_ROLE_ID] });
    expect((await b.service.setUserRoles(TA1, { user_id: b.admin.id }, { role_ids: [VIEWER] })).roleIds).toEqual([VIEWER]);
  });
  it('S01: a platform administrator has no own tenant (403, recorded); a closed tenant takes no change', async () => {
    const b = await build();
    for (const run of [() => b.service.listRoles(PLATFORM), () => b.service.listUsers(PLATFORM, {}), () => b.service.createRole(PLATFORM, { name: 'Aa', rights: ['audit:read'] })]) expect(await code(run())).toBe('FORBIDDEN');
    expect(b.rows.filter((r) => r.result === 'refused' && (r.detail as { code: string }).code === 'FORBIDDEN')).toHaveLength(3);
    const closed = await build({ status: 'deleting' });
    expect(await code(closed.service.createRole(TA1, { name: 'Late', rights: ['audit:read'] }))).toBe('TRANSITION_REFUSED');
  });
  it('S04: when the audit cannot be written nothing changes and no session ends', async () => {
    const b = await build({ auditDown: true });
    await expect(b.service.setUserRoles(TA1, { user_id: b.ann.id }, { role_ids: [VIEWER] })).rejects.toThrow('AUDIT_DOWN');
    expect((await b.repo.findUser(T1, b.ann.id))?.roleIds).toEqual([]);
    expect(b.sessions.ended).toHaveLength(0);
    await expect(b.service.createRole(TA1, { name: 'Auditor', rights: ['audit:read'] })).rejects.toThrow('AUDIT_DOWN');
    expect((await b.repo.listRoles(T1)).filter((r) => !r.standard)).toHaveLength(0);
  });
  it('S05: the same key twice has one effect', async () => {
    const b = await build();
    const a = await b.service.createRole(TA1, { name: 'Auditor', rights: ['audit:read'] }, 'k1');
    const c = await b.service.createRole(TA1, { name: 'Auditor', rights: ['audit:read'] }, 'k1');
    expect(c).toEqual(a);
    expect(b.rows.filter((r) => r.action === 'role.created' && r.result === 'success')).toHaveLength(1);
  });
});
