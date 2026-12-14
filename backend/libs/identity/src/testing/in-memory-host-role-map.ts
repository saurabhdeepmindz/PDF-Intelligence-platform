/**
 * @file    in-memory-host-role-map.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * An in-memory host role map for tests. In plain words: behaves like the database repository, including rollback on failure.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 *
 * @story    US-IDN01-011
 * @ac       AC-IDN-13, AC-IDN-14, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @contract API-ACC-13, API-ACC-14
 * @subtask  ST-IDN01-011-BE-03
 */

import type { HostRoleEntry } from '../host-role-map-rules';
import type { HostMapTx, HostRoleMapRepository } from '../repositories/host-role-map';

export class InMemoryHostRoleMap implements HostRoleMapRepository {
  private maps = new Map<string, HostRoleEntry[]>();

  async inTransaction<T>(work: (tx: HostMapTx) => Promise<T>): Promise<T> {
    const before = new Map([...this.maps].map(([k, v]) => [k, v.map((e) => ({ hostRole: e.hostRole, roleIds: [...e.roleIds] }))]));
    try { return await work({ kind: 'host-map-tx' }); } catch (e) { this.maps = before; throw e; }
  }
  async read(tenantId: string): Promise<HostRoleEntry[]> {
    return (this.maps.get(tenantId) ?? []).map((e) => ({ hostRole: e.hostRole, roleIds: [...e.roleIds].sort() })).sort((a, b) => (a.hostRole < b.hostRole ? -1 : 1));
  }
  async replace(_tx: HostMapTx, tenantId: string, entries: HostRoleEntry[], _actorId?: string): Promise<HostRoleEntry[]> {
    this.maps.set(tenantId, entries.map((e) => ({ hostRole: e.hostRole, roleIds: [...e.roleIds] })));
    return this.read(tenantId);
  }
}
