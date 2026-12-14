/**
 * @file    contract.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The contract of the security settings record. In plain words: what the settings calls need to read and write, always inside one tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/security-settings/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-01 to AC-SEC-PADM-08-07, AC-SEC-TADM-08-01 to AC-SEC-TADM-08-07
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @subtask  ST-IDN01-008-BE-03
 */

import type { SecuritySettings } from '../../security-settings-rules';

export interface SettingsTx { readonly kind: 'settings-tx' }

export interface SecuritySettingsRepository {
  inTransaction<T>(work: (tx: SettingsTx) => Promise<T>): Promise<T>;
  /** The settings of one tenant, or the defaults when none are saved. */
  read(tenantId: string, tx?: SettingsTx): Promise<SecuritySettings>;
  /** Save the settings of one tenant (one row per tenant). */
  save(tx: SettingsTx, tenantId: string, settings: SecuritySettings, actorId: string): Promise<SecuritySettings>;
}
