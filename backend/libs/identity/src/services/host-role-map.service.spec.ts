/**
 * @file    host-role-map.service.spec.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Tests of the host role map service. In plain words: these tests prove the map stays inside one tenant, that nobody maps a role with rights above their own, that a failed write leaves nothing, and that every change and refusal is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-IDN01-011-S01, J01
 * @story    US-IDN01-011
 * @ac       AC-IDN-13, AC-IDN-14, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @contract API-ACC-13, API-ACC-14
 * @subtask  ST-IDN01-011-BE-02
 */

import { RequestValidator } from '@pdf/security';
import { STANDARD_ROLES } from '../rbac-rules';
import { InMemoryHostRoleMap } from '../testing/in-memory-host-role-map';
import { InMemoryRbacRepository } from '../testing/in-memory-rbac';
import { HostRoleMapService } from './host-role-map.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA1 = { userId: 'u-ta1', tenantId: T1, sessionId: 's1', role: 'A4' };
const TA2 = { userId: 'u-ta2', tenantId: T2, sessionId: 's2', role: 'A4' };
const PLATFORM = { userId: 'u-admin', tenantId: 'platform', sessionId: 's0', role: 'A3' };
const REVIEWER = STANDARD_ROLES[2].id;
const VIEWER = STANDARD_ROLES[4].id;
const PUBLISHER = STANDARD_ROLES[3].id;

async function build(opts: { status?: string } = {}) {
  const roles = new InMemoryRbacRepository();
  const map = new InMemoryHostRoleMap();
  const rows: Record<string, unknown>[] = [];
  const audit = { write: async (e: Record<string, unknown>) => { rows.push(e); } };
  const kv = new Map<string, unknown>();
  const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (kv.has(id)) return kv.get(id) as T; const r = await run(); kv.set(id, r); return r; } };
  const service = new HostRoleMapService(map, roles, { statusOf: async (id) => (id === T1 || id === T2 ? opts.status ?? 'active' : undefined) }, new RequestValidator(), audit as never, idem);
  return { service, roles, map, rows };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const fields = (p: Promise<unknown>) => p.then(() => [] as string[], (e: { fields?: { field: string }[]; message: string }) => e.fields?.map((f) => f.field) ?? [e.message]);
const body = (...entries: [string, string[]][]) => ({ entries: entries.map(([host_role, role_ids]) => ({ host_role, role_ids })) });

describe('HostRoleMapService', () => {
  it('starts empty, saves a map and reads it back, sorted (API-ACC-13, 14)', async () => {
    const { service, rows } = await build();
    expect(await service.getMap(TA1)).toEqual([]);
    const saved = await service.setMap(TA1, body(['Reader', [VIEWER]], ['Editor', [REVIEWER, VIEWER]]));
    expect(saved.map((e) => e.hostRole)).toEqual(['Editor', 'Reader']);
    expect(await service.getMap(TA1)).toEqual(saved);
    expect(rows.at(-1)).toMatchObject({ action: 'host_role_map.changed', result: 'success', tenantId: T1 });
  });
  it('replaces the whole map and an empty list clears it', async () => {
    const { service } = await build();
    await service.setMap(TA1, body(['Editor', [VIEWER]]));
    await service.setMap(TA1, body(['Other', [VIEWER]]));
    expect((await service.getMap(TA1)).map((e) => e.hostRole)).toEqual(['Other']);
    await service.setMap(TA1, { entries: [] });
    expect(await service.getMap(TA1)).toEqual([]);
  });
  it('keeps each tenant\'s map apart (AC-IDN-14)', async () => {
    const { service } = await build();
    await service.setMap(TA1, body(['Editor', [VIEWER]]));
    expect(await service.getMap(TA2)).toEqual([]);
    await service.setMap(TA2, body(['Boss', [REVIEWER]]));
    expect((await service.getMap(TA1)).map((e) => e.hostRole)).toEqual(['Editor']);
  });
  it('a repeat with the same key gives the first answer; an unchanged map writes no second audit row', async () => {
    const { service, rows } = await build();
    const a = await service.setMap(TA1, body(['Editor', [VIEWER]]), 'k1');
    const n = rows.length;
    expect(await service.setMap(TA1, body(['Editor', [VIEWER]]), 'k1')).toEqual(a);
    await service.setMap(TA1, body(['Editor', [VIEWER]]));
    expect(rows.length).toBe(n);
  });
  it('refuses bad bodies with the field named and stores nothing (AC-SEC-IDN-02)', async () => {
    const { service, rows } = await build();
    for (const bad of [{}, { entries: 'x' }, { entries: [{ host_role: "x'; DROP", role_ids: [VIEWER] }] }, { entries: [{ host_role: 'A', role_ids: [] }] },
      body(['Editor', [VIEWER]], ['EDITOR', [VIEWER]]), { entries: [], extra: 1 }, 'text', null]) {
      expect(await code(service.setMap(TA1, bad))).toBe('VALIDATION_FAILED');
    }
    expect(await fields(service.setMap(TA1, body(['Editor', [VIEWER]], ['editor', [VIEWER]])))).toEqual(['entries']);
    expect(await fields(service.setMap(TA1, { entries: [], extra: 1 }))).toEqual(['extra']);
    expect(await service.getMap(TA1)).toEqual([]);
    expect(rows.every((r) => r.result === 'refused')).toBe(true);
  });
  it('refuses a role that does not exist, a platform role, or another tenant\'s role', async () => {
    const { service, roles } = await build();
    const mine = await roles.saveRole({ kind: 'identity-tx' }, { tenantId: T2, name: 'Theirs', rights: ['audit:read'], actorId: 'x' });
    for (const id of ['00000000-0000-4000-8000-0000000009ff', STANDARD_ROLES[0].id, mine.id]) {
      expect(await fields(service.setMap(TA1, body(['Editor', [id]])))).toEqual(['entries']);
    }
  });
  it('nobody maps a role carrying rights they do not hold (AC-IDN-07)', async () => {
    const { service, roles } = await build();
    const me = await roles.saveUser({ tenantId: T1, email: 'me@a.test', actorId: 'x' });
    await roles.inTransaction((tx) => roles.setUserRoles(tx, T1, me.id, [VIEWER], 'x'));
    const caller = { ...TA1, userId: me.id };
    expect(await code(service.setMap(caller, body(['Editor', [PUBLISHER]])))).toBe('VALIDATION_FAILED');
    expect(await code(service.setMap(caller, body(['Editor', [VIEWER]])))).toBe('OK');
  });
  it('a failed write leaves the old map in place (one transaction)', async () => {
    const { service, map } = await build();
    await service.setMap(TA1, body(['Editor', [VIEWER]]));
    const real = map.replace.bind(map);
    map.replace = async (...a: Parameters<typeof map.replace>) => { await real(...a); throw new Error('DB_DOWN'); };
    expect(await code(service.setMap(TA1, body(['Other', [VIEWER]])))).toBe('DB_DOWN');
    expect((await service.getMap(TA1)).map((e) => e.hostRole)).toEqual(['Editor']);
  });
  it('a platform administrator has no own tenant; a stopped tenant takes no change', async () => {
    const { service } = await build();
    expect(await code(service.getMap(PLATFORM))).toBe('FORBIDDEN');
    expect(await code(service.setMap(PLATFORM, { entries: [] }))).toBe('FORBIDDEN');
    const closed = await build({ status: 'deleting' });
    expect(await code(closed.service.setMap(TA1, { entries: [] }))).toBe('TRANSITION_REFUSED');
  });
  it('no map is saved when the audit cannot be written', async () => {
    const roles = new InMemoryRbacRepository();
    const map = new InMemoryHostRoleMap();
    const service = new HostRoleMapService(map, roles, { statusOf: async () => 'active' }, new RequestValidator(), { write: async () => { throw new Error('AUDIT_DOWN'); } }, { intercept: async <T>(_t: string, _k: string | undefined, run: () => Promise<T>) => run() });
    expect(await code(service.setMap(TA1, body(['Editor', [VIEWER]])))).toBe('AUDIT_DOWN');
    expect(await map.read(T1)).toEqual([]);
  });
  it('resolve: an unmapped host role gives no rights and is recorded; a changed map applies at the next sign-in (AC-IDN-13)', async () => {
    const { service, rows } = await build();
    await service.setMap(TA1, body(['Editor', [REVIEWER]]));
    expect(await service.resolve(T1, 'u1', ['Editor', 'Wizard'])).toEqual({ roleIds: [REVIEWER], unmapped: ['Wizard'] });
    expect(rows.at(-1)).toMatchObject({ action: 'host_role.unmapped', detail: { unmapped: ['Wizard'] } });
    await service.setMap(TA1, body(['Editor', [VIEWER]]));
    expect((await service.resolve(T1, 'u1', ['Editor'])).roleIds).toEqual([VIEWER]);
    expect(await service.resolve(T2, 'u2', ['Editor'])).toEqual({ roleIds: [], unmapped: ['Editor'] });
    expect(await code(service.resolve(T1, 'u1', ['<x>']))).toBe('VALIDATION_FAILED');
    expect(await code(service.resolve(T1, 'u1', Array.from({ length: 51 }, (_, i) => `r${i}`)))).toBe('VALIDATION_FAILED');
    expect(await service.resolve(T1, 'u1', 'oops')).toEqual({ roleIds: [], unmapped: [] });
  });
});
