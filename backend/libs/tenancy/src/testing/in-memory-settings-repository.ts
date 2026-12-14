/**
 * @file    in-memory-settings-repository.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Test-only stand-in of the settings store. In plain words: keeps settings rows in memory so the rules can be tested without a database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story   US-TEN01-006
 * @subtask ST-TEN01-006-BE-03
 */
import type { SettingsRecord, SettingsToSave, TenantSettingsRepository } from '../repositories/tenant-level-configuration';
import type { TenantTx } from '../repositories/tenant-onboarding';
import type { InMemoryTenantRepository } from './in-memory-tenant-repository';

export class InMemorySettingsRepository implements TenantSettingsRepository {
  rows = new Map<string, SettingsRecord>();
  /** Join the transaction of the tenant store, so a refused change leaves no settings row behind. */
  constructor(tenants?: InMemoryTenantRepository) {
    tenants?.participants.push(() => { const before = new Map(this.rows); return () => { this.rows = before; }; });
  }
  async find(tenantId: string, _tx?: TenantTx): Promise<SettingsRecord | undefined> { return this.rows.get(tenantId); }
  async save(_tx: TenantTx, input: SettingsToSave): Promise<SettingsRecord> {
    const row: SettingsRecord = { tenantId: input.tenantId, values: { ...input.values }, chosen: [...input.chosen], updatedAt: new Date(), updatedBy: input.actorId };
    this.rows.set(input.tenantId, row);
    return row;
  }
}
