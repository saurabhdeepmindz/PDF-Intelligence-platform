/**
 * @file    current-user.service.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the current user answer. In plain words: these tests prove a person sees their own roles and rights, a session with no record is the Tenant Admin, and a platform administrator has no tenant roles.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-008-S01, J01
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-01 to AC-SEC-PADM-08-07
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @subtask  ST-IDN01-008-BE-02
 */

import { STANDARD_ROLES } from '../rbac-rules';
import { InMemoryRbacRepository } from '../testing/in-memory-rbac';
import { CurrentUserService } from './current-user.service';

const T1 = '00000000-0000-4000-8000-000000000001';

describe('CurrentUserService', () => {
  it('shows the roles and rights of the caller own record', async () => {
    const repo = new InMemoryRbacRepository();
    const u = await repo.saveUser({ tenantId: T1, email: 'v@a.test', displayName: 'Vee', actorId: 'x' });
    await repo.inTransaction((tx) => repo.setUserRoles(tx, T1, u.id, [STANDARD_ROLES[4].id], 'x'));
    const me = await new CurrentUserService(repo).whoAmI({ userId: u.id, tenantId: T1, sessionId: 's', role: 'A4' });
    expect(me).toMatchObject({ email: 'v@a.test', displayName: 'Vee', roles: [{ name: 'Viewer' }], rights: ['documents:read', 'feedback:read', 'feedback:write', 'search:read'] });
  });
  it('a session with no user record is the Tenant Admin; a platform administrator has no tenant', async () => {
    const svc = new CurrentUserService(new InMemoryRbacRepository());
    const ta = await svc.whoAmI({ userId: 'unknown', tenantId: T1, sessionId: 's', role: 'A4' });
    expect(ta.roles.map((r) => r.name)).toEqual(['Tenant Admin']);
    expect(ta.rights.length).toBe(18);
    expect(await svc.whoAmI({ userId: 'a', tenantId: 'platform', sessionId: 's', role: 'A3' })).toEqual({ userId: 'a', role: 'A3', roles: [], rights: [] });
  });
});
