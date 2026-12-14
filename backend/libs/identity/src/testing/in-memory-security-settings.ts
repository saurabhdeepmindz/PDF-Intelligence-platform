/**
 * @file    in-memory-security-settings.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * An in-memory security settings record for tests. In plain words: behaves like the database repository, including rollback on failure.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-IDN01-008
 * @ac       AC-SEC-PADM-08-01 to AC-SEC-PADM-08-07, AC-SEC-TADM-08-01 to AC-SEC-TADM-08-07
 * @contract API-ACC-15, API-ACC-16, API-ACC-18
 * @subtask  ST-IDN01-008-BE-03
 */

import { DEFAULT_SETTINGS } from '../security-settings-rules';
import type { SecuritySettings } from '../security-settings-rules';
import type { SecuritySettingsRepository, SettingsTx } from '../repositories/security-settings';

export class InMemorySecuritySettings implements SecuritySettingsRepository {
  private rows = new Map<string, SecuritySettings>();
  async inTransaction<T>(work: (tx: SettingsTx) => Promise<T>): Promise<T> {
    const before = new Map(this.rows);
    try { return await work({ kind: 'settings-tx' }); } catch (e) { this.rows = before; throw e; }
  }
  async read(tenantId: string): Promise<SecuritySettings> { return { ...(this.rows.get(tenantId) ?? DEFAULT_SETTINGS) }; }
  async save(_tx: SettingsTx, tenantId: string, s: SecuritySettings, _actorId?: string): Promise<SecuritySettings> { this.rows.set(tenantId, { ...s }); return this.read(tenantId); }
}
