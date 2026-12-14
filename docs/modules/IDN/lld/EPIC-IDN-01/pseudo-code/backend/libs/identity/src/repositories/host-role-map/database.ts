/**
 * @file    database.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The only code that touches PostgreSQL for the host role map. In plain words: reads and replaces the map of one tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/host-role-map/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-011
 * @ac       AC-IDN-13, AC-IDN-14, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @contract API-ACC-13, API-ACC-14
 * @subtask  ST-IDN01-011-BE-03
 */

import type { Prisma, PrismaClient } from '@pdf/db';
import type { HostRoleEntry } from '../../host-role-map-rules';
import type { HostMapTx, HostRoleMapRepository } from './contract';

interface Handle extends HostMapTx { client: Prisma.TransactionClient }

/**
 * PrismaHostRoleMapRepository
 * In plain words: the map is read and replaced for one tenant at a time; a replace writes every row or none.
 *
 * @story    US-IDN01-011
 * @subtask  ST-IDN01-011-BE-03
 * @ac       AC-IDN-14
 */
export class PrismaHostRoleMapRepository implements HostRoleMapRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: HostMapTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'host-map-tx', client } as Handle));
  }

  async read(tenantId: string, tx?: HostMapTx): Promise<HostRoleEntry[]> {
    const rows = await (tx ? (tx as Handle).client : this.db).hostRoleMapping.findMany({ where: { tenantId }, orderBy: [{ hostRole: 'asc' }, { roleId: 'asc' }] });
    const by = new Map<string, string[]>();
    for (const r of rows) by.set(r.hostRole, [...(by.get(r.hostRole) ?? []), r.roleId]);
    return [...by].map(([hostRole, roleIds]) => ({ hostRole, roleIds }));
  }

  async replace(tx: HostMapTx, tenantId: string, entries: HostRoleEntry[], actorId: string): Promise<HostRoleEntry[]> {
    const client = (tx as Handle).client;
    await client.hostRoleMapping.deleteMany({ where: { tenantId } });
    const data = entries.flatMap((e) => e.roleIds.map((roleId) => ({ tenantId, hostRole: e.hostRole, roleId, createdBy: actorId })));
    if (data.length > 0) await client.hostRoleMapping.createMany({ data });
    return this.read(tenantId, tx);
  }
}
