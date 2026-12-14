/**
 * @file    role-based-access-control.controller.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the user and role controller. In plain words: these tests prove the status codes, the standard error shape and that the right to call is checked first.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-009-S01, J01
 * @story    US-IDN01-009
 * @ac       AC-IDN-06, AC-IDN-07, AC-SEC-PADM-07-01
 * @contract API-ACC-01, API-ACC-02, API-ACC-03, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07
 * @subtask  ST-IDN01-009-BE-01
 */

import { RoleBasedAccessControlService, STANDARD_ROLES } from '@pdf/identity';
import { RequestValidator } from '@pdf/security';
import { InMemoryRbacRepository, InMemoryUserSessions } from '../../../../../libs/identity/src/testing/in-memory-rbac';
import { AccessGuard } from '../../guards/access.guard';
import type { RightsLookup, Session, SessionVerifierPort } from '../../guards/access.guard';
import type { ApiCall } from '../../http/api-failure';
import { RoleBasedAccessControlController } from './role-based-access-control.controller';

const T1 = '00000000-0000-4000-8000-000000000001';
const ADMIN: Session = { userId: 'u-admin', tenantId: 'platform', sessionId: 's1', role: 'A3' };
const TA: Session = { userId: 'u-ta', tenantId: T1, sessionId: 's2', role: 'A4' };
const LOW: Session = { userId: 'u-low', tenantId: T1, sessionId: 's3', role: 'A4' };
type Body = { data?: Record<string, unknown> | Record<string, unknown>[]; meta?: { next_cursor: string | null }; error?: { code: string; request_id: string; fields: { name: string }[] } };

async function build() {
  const sessions: Record<string, Session> = { 'tok-admin': ADMIN, 'tok-ta': TA, 'tok-low': LOW };
  const rights: Record<string, string[]> = { 'u-admin': ['tenant:read'], 'u-ta': ['access:read', 'access:manage'], 'u-low': ['access:read'] };
  const verifier: SessionVerifierPort = { verify: async (c) => (c && sessions[c] ? { ok: true, session: sessions[c] } : { ok: false, reason: 'NO_SESSION' }) };
  const lookup: RightsLookup = { rightsOf: async (u) => rights[u] ?? [] };
  const guard = new AccessGuard(verifier, lookup, { record: async () => undefined }, []);
  const repo = new InMemoryRbacRepository();
  const ann = await repo.saveUser({ tenantId: T1, email: 'ann@a.test', actorId: 'x' });
  const audit = { write: async () => undefined };
  const idem = { intercept: async <T>(_t: string, _k: string | undefined, run: () => Promise<T>) => run() };
  const service = new RoleBasedAccessControlService(repo, { statusOf: async () => 'active' }, new InMemoryUserSessions(), new RequestValidator(), audit as never, idem);
  const controller = new RoleBasedAccessControlController(guard, service);
  const call = (over: Partial<ApiCall>): ApiCall => ({ method: 'GET', path: '/api/v1/access/roles', credential: 'tok-ta', requestId: 'req-1', ...over });
  return { controller, call, ann };
}

describe('RoleBasedAccessControlController', () => {
  it('API-ACC-04 / 05 / 06 / 07: list 200, create 201, change 200, delete 204', async () => {
    const b = await build();
    const list = await b.controller.listRoles(b.call({}));
    expect(list.status).toBe(200);
    expect(((list.body as Body).data as unknown[]).length).toBe(6);
    const made = await b.controller.createRole(b.call({ method: 'POST', body: { name: 'Auditor', rights: ['audit:read'] } }));
    expect(made.status).toBe(201);
    const id = String(((made.body as Body).data as Record<string, unknown>).id);
    const changed = await b.controller.updateRole(b.call({ method: 'PUT', params: { role_id: id }, body: { name: 'Audit reader' } }));
    expect(changed.status).toBe(200);
    expect(((changed.body as Body).data as Record<string, unknown>).name).toBe('Audit reader');
    const gone = await b.controller.deleteRole(b.call({ method: 'DELETE', params: { role_id: id } }));
    expect(gone.status).toBe(204);
  });
  it('API-ACC-01 / 02 / 03: users list with a cursor, one user, roles given', async () => {
    const b = await build();
    const page = await b.controller.listUsers(b.call({ path: '/api/v1/access/users', query: { limit: '1' } }));
    expect(page.status).toBe(200);
    expect((page.body as Body).meta).toEqual({ next_cursor: null });
    const one = await b.controller.getUser(b.call({ params: { user_id: b.ann.id } }));
    expect(((one.body as Body).data as Record<string, unknown>).email).toBe('ann@a.test');
    const set = await b.controller.setUserRoles(b.call({ method: 'PUT', params: { user_id: b.ann.id }, body: { role_ids: [STANDARD_ROLES[4].id] } }));
    expect(((set.body as Body).data as Record<string, unknown>).role_ids).toEqual([STANDARD_ROLES[4].id]);
  });
  it('422 names the field; 404 for an unknown role or user; 422 STANDARD_ROLE_FIXED', async () => {
    const b = await build();
    const bad = await b.controller.createRole(b.call({ method: 'POST', body: { name: 'Auditor', rights: ['sky:fall'] } }));
    expect(bad.status).toBe(422);
    expect((bad.body as Body).error).toMatchObject({ code: 'VALIDATION_FAILED', request_id: 'req-1' });
    expect((bad.body as Body).error?.fields.map((f) => f.name)).toEqual(['rights']);
    expect((await b.controller.getUser(b.call({ params: { user_id: '00000000-0000-4000-8000-0000000009ff' } }))).status).toBe(404);
    expect((await b.controller.deleteRole(b.call({ method: 'DELETE', params: { role_id: '00000000-0000-4000-8000-0000000009ff' } }))).status).toBe(404);
    const fixed = await b.controller.deleteRole(b.call({ method: 'DELETE', params: { role_id: STANDARD_ROLES[4].id } }));
    expect(fixed.status).toBe(422);
    expect((fixed.body as Body).error?.code).toBe('STANDARD_ROLE_FIXED');
  });
  it('S01: 401 without sign-in; 403 without the right to manage; a platform administrator has no own tenant', async () => {
    const b = await build();
    expect((await b.controller.listRoles(b.call({ credential: undefined }))).status).toBe(401);
    expect((await b.controller.createRole(b.call({ method: 'POST', credential: 'tok-low', body: { name: 'Auditor', rights: ['audit:read'] } }))).status).toBe(403);
    expect((await b.controller.listRoles(b.call({ credential: 'tok-low' }))).status).toBe(200);
    expect((await b.controller.listRoles(b.call({ credential: 'tok-admin' }))).status).toBe(403);
  });
});

describe('FineGrainedPermissionsController', () => {
  it('API-ACC-08: 200 with the list; 403 without the right; 401 without a session; 403 for a platform administrator', async () => {
    const { FineGrainedPermissionsController } = await import('./fine-grained-permissions.controller');
    const { FineGrainedPermissionsService } = await import('@pdf/identity');
    const sessions: Record<string, Session> = { 'tok-ta': TA, 'tok-admin': ADMIN, 'tok-none': { ...TA, userId: 'u-none' } };
    const rights: Record<string, string[]> = { 'u-ta': ['access:read'], 'u-admin': ['access:read'], 'u-none': [] };
    const guard = new AccessGuard({ verify: async (c) => (c && sessions[c] ? { ok: true, session: sessions[c] } : { ok: false, reason: 'NO_SESSION' }) }, { rightsOf: async (u) => rights[u] ?? [] }, { record: async () => undefined }, []);
    const service = new FineGrainedPermissionsService(new InMemoryRbacRepository(), { statusOf: async () => 'active' }, new RequestValidator(), { write: async () => undefined });
    const controller = new FineGrainedPermissionsController(guard, service);
    const call = (credential?: string): ApiCall => ({ method: 'GET', path: '/api/v1/access/permissions', credential, requestId: 'req-1' });
    const ok = await controller.listPermissions(call('tok-ta'));
    expect(ok.status).toBe(200);
    expect(((ok.body as Body).data as Record<string, unknown>[])[0]).toEqual({ right: 'documents:read', resource: 'documents', action: 'read', standard_roles: ['Tenant Admin', 'Reviewer', 'Publisher', 'Viewer', 'Contributor'], can_give: true });
    expect((await controller.listPermissions(call('tok-none'))).status).toBe(403);
    expect((await controller.listPermissions(call())).status).toBe(401);
    expect((await controller.listPermissions(call('tok-admin'))).status).toBe(403);
  });
});

describe('HostRoleMapController', () => {
  it('API-ACC-13 / 14: read 200, change 200 with the answer shape; 403 without the right; 401; 403 for a platform administrator; 422 names the field', async () => {
    const { HostRoleMapController } = await import('./host-role-map.controller');
    const { HostRoleMapService } = await import('@pdf/identity');
    const { InMemoryHostRoleMap } = await import('../../../../../libs/identity/src/testing/in-memory-host-role-map');
    const sessions: Record<string, Session> = { 'tok-ta': TA, 'tok-admin': ADMIN, 'tok-low': LOW };
    const rights: Record<string, string[]> = { 'u-ta': ['access:read', 'access:manage'], 'u-admin': ['access:read', 'access:manage'], 'u-low': ['access:read'] };
    const guard = new AccessGuard({ verify: async (c) => (c && sessions[c] ? { ok: true, session: sessions[c] } : { ok: false, reason: 'NO_SESSION' }) }, { rightsOf: async (u) => rights[u] ?? [] }, { record: async () => undefined }, []);
    const service = new HostRoleMapService(new InMemoryHostRoleMap(), new InMemoryRbacRepository(), { statusOf: async () => 'active' }, new RequestValidator(), { write: async () => undefined }, { intercept: async <T>(_t: string, _k: string | undefined, run: () => Promise<T>) => run() });
    const controller = new HostRoleMapController(guard, service);
    const call = (over: Partial<ApiCall>): ApiCall => ({ method: 'GET', path: '/api/v1/access/host-role-map', credential: 'tok-ta', requestId: 'req-1', ...over });
    expect((await controller.getHostRoleMap(call({}))).body).toEqual({ data: { entries: [] } });
    const set = await controller.setHostRoleMap(call({ method: 'PUT', body: { entries: [{ host_role: 'Editor', role_ids: [STANDARD_ROLES[4].id] }] } }));
    expect(set.status).toBe(200);
    expect(set.body).toEqual({ data: { entries: [{ host_role: 'Editor', role_ids: [STANDARD_ROLES[4].id] }] } });
    expect((await controller.setHostRoleMap(call({ method: 'PUT', credential: 'tok-low', body: { entries: [] } }))).status).toBe(403);
    expect((await controller.getHostRoleMap(call({ credential: undefined }))).status).toBe(401);
    expect((await controller.getHostRoleMap(call({ credential: 'tok-admin' }))).status).toBe(403);
    const bad = await controller.setHostRoleMap(call({ method: 'PUT', body: { entries: [{ host_role: "x'", role_ids: [] }] } }));
    expect(bad.status).toBe(422);
    expect((bad.body as Body).error?.fields.map((f) => f.name)).toEqual(['entries']);
  });
});

describe('UserIdentityFederationController', () => {
  it('API-ACC-18 / 15 / 16: me 200, settings read and changed; 403 without the right; 401; 403 for a platform administrator on settings; 422 names the field', async () => {
    const { UserIdentityFederationController } = await import('./user-identity-federation.controller');
    const { SecuritySettingsService, CurrentUserService } = await import('@pdf/identity');
    const { InMemorySecuritySettings } = await import('../../../../../libs/identity/src/testing/in-memory-security-settings');
    const sessions: Record<string, Session> = { 'tok-ta': TA, 'tok-admin': ADMIN, 'tok-low': LOW };
    const rights: Record<string, string[]> = { 'u-ta': ['access:read', 'access:manage', 'session:read'], 'u-admin': ['session:read', 'access:read'], 'u-low': ['session:read'] };
    const guard = new AccessGuard({ verify: async (c) => (c && sessions[c] ? { ok: true, session: sessions[c] } : { ok: false, reason: 'NO_SESSION' }) }, { rightsOf: async (u) => rights[u] ?? [] }, { record: async () => undefined }, []);
    const settings = new SecuritySettingsService(new InMemorySecuritySettings(), { statusOf: async () => 'active' }, new RequestValidator(), { write: async () => undefined }, { intercept: async <T>(_t: string, _k: string | undefined, run: () => Promise<T>) => run() });
    const controller = new UserIdentityFederationController(guard, settings, new CurrentUserService(new InMemoryRbacRepository()));
    const call = (over: Partial<ApiCall>): ApiCall => ({ method: 'GET', path: '/api/v1/access/security-settings', credential: 'tok-ta', requestId: 'req-1', ...over });
    const me = await controller.getCurrentUser(call({ path: '/api/v1/access/me' }));
    expect(me.status).toBe(200);
    expect((me.body as Body).data).toMatchObject({ user_id: 'u-ta', tenant_id: T1, role: 'A4', roles: [{ name: 'Tenant Admin' }] });
    expect(((await controller.getCurrentUser(call({ path: '/api/v1/access/me', credential: 'tok-admin' }))).body as Body).data).toMatchObject({ tenant_id: null, role: 'A3', roles: [] });
    expect((await controller.getCurrentUser(call({ credential: 'tok-low' }))).status).toBe(200);
    expect(((await controller.getSecuritySettings(call({}))).body as Body).data).toMatchObject({ sso_method: 'none', issuer: null, access_token_minutes: 15 });
    const put = await controller.setSecuritySettings(call({ method: 'PUT', body: { sso_method: 'oidc', issuer: 'https://idp.example.org', audience: 'pdf', jwks_uri: 'https://idp.example.org/keys' } }));
    expect(put.status).toBe(200);
    expect((put.body as Body).data).toMatchObject({ sso_method: 'oidc', jwks_uri: 'https://idp.example.org/keys' });
    expect((await controller.getSecuritySettings(call({ credential: 'tok-low' }))).status).toBe(403);
    expect((await controller.getSecuritySettings(call({ credential: undefined }))).status).toBe(401);
    expect((await controller.getSecuritySettings(call({ credential: 'tok-admin' }))).status).toBe(403);
    const bad = await controller.setSecuritySettings(call({ method: 'PUT', body: { jwks_uri: 'https://127.0.0.1/k' } }));
    expect(bad.status).toBe(422);
    expect((bad.body as Body).error?.fields.map((f) => f.name)).toEqual(['jwks_uri']);
  });
});
