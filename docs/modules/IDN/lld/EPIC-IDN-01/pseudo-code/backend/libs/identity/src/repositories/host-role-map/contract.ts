/**
 * @file    contract.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The contract of the host role map record. In plain words: what the map calls need to read and write, always inside one tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/host-role-map/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-011
 * @ac       AC-IDN-13, AC-IDN-14, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @contract API-ACC-13, API-ACC-14
 * @subtask  ST-IDN01-011-BE-03
 */

import type { HostRoleEntry } from '../../host-role-map-rules';

/** A handle on one open database transaction; only the repository looks inside it. */
export interface HostMapTx { readonly kind: 'host-map-tx' }

export interface HostRoleMapRepository {
  inTransaction<T>(work: (tx: HostMapTx) => Promise<T>): Promise<T>;
  /** The whole map of one tenant, ordered by host role. */
  read(tenantId: string, tx?: HostMapTx): Promise<HostRoleEntry[]>;
  /** Replace the whole map of one tenant (all rows or none) and return it as stored. */
  replace(tx: HostMapTx, tenantId: string, entries: HostRoleEntry[], actorId: string): Promise<HostRoleEntry[]>;
}
