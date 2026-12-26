/**
 * @file    fine-grained-permissions.service.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the permissions list. In plain words: these tests prove every right is listed once, that the standard roles carrying it are named, that a person sees as givable only the rights they hold, and that a platform administrator (no own tenant) is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-010-S01, J01
 * @story    US-IDN01-010
 * @ac       AC-IDN-12, AC-SEC-IDN-01
 * @contract API-ACC-08
 * @subtask  ST-IDN01-010-BE-02
 */

import { RequestValidator } from '@pdf/security';
import { RIGHTS_CATALOGUE, STANDARD_ROLES, TENANT_ADMIN_ROLE_ID } from '../rbac-rules';
import { InMemoryRbacRepository } from '../testing/in-memory-rbac';
import { FineGrainedPermissionsService } from './fine-grained-permissions.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const TA = { userId: 'u-none', tenantId: T1, sessionId: 's1', role: 'A4' };
const PLATFORM = { userId: 'u-admin', tenantId: 'platform', sessionId: 's0', role: 'A3' };

async function build() {
  const repo = new InMemoryRbacRepository();
  const rows: Record<string, unknown>[] = [];
  const service = new FineGrainedPermissionsService(repo, { statusOf: async () => 'active' }, new RequestValidator(), { write: async (e) => { rows.push(e as never); } });
  return { repo, service, rows };
}

describe('FineGrainedPermissionsService', () => {
  it('lists every right once with its resource, action and the standard roles that carry it', async () => {
    const { service } = await build();
    const list = await service.listPermissions(TA);
    expect(list.map((e) => e.right)).toEqual([...RIGHTS_CATALOGUE]);
    const read = list.find((e) => e.right === 'documents:read')!;
    expect(read).toMatchObject({ resource: 'documents', action: 'read' });
    expect(read.standardRoles).toEqual(['Tenant Admin', 'Reviewer', 'Publisher', 'Viewer', 'Contributor']);
    expect(list.find((e) => e.right === 'roles:manage')!.standardRoles).toEqual(['Tenant Admin']);
  });
  it('a session without a user record holds the Tenant Admin rights: all givable', async () => {
    const { service } = await build();
    expect((await service.listPermissions(TA)).every((e) => e.canGive)).toBe(true);
  });
  it('a person holding narrower roles may give only the rights they hold (AC-IDN-07)', async () => {
    const { repo, service } = await build();
    const me = await repo.saveUser({ tenantId: T1, email: 'me@a.test', actorId: 'x' });
    await repo.inTransaction((tx) => repo.setUserRoles(tx, T1, me.id, [STANDARD_ROLES[4].id], 'x'));
    const list = await service.listPermissions({ ...TA, userId: me.id });
    expect(list.filter((e) => e.canGive).map((e) => e.right)).toEqual(['documents:read', 'search:read', 'feedback:read', 'feedback:write']);
  });
  it('a platform administrator has no own tenant: refused and recorded', async () => {
    const { service, rows } = await build();
    await expect(service.listPermissions(PLATFORM)).rejects.toThrow('FORBIDDEN');
    expect(rows[0]).toMatchObject({ action: 'permission.listed', result: 'refused' });
    expect(TENANT_ADMIN_ROLE_ID).toBeDefined();
  });
});
