/**
 * @file    contract.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The interface of the tenant settings records. In plain words: what the service may ask of the settings store; only the database class behind it touches PostgreSQL (rule B5).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/repositories/tenant-level-configuration/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-006
 * @subtask ST-TEN01-006-BE-03
 */

import type { SettingName, SettingValues } from '../../tenant-settings-rules';
import type { TenantTx } from '../tenant-onboarding';

/** What is stored: the values at the last save, and which settings the tenant chose (the rest follow the platform default). */
export interface SettingsRecord {
  tenantId: string;
  values: SettingValues;
  chosen: SettingName[];
  updatedAt: Date;
  updatedBy: string;
}
export interface SettingsToSave { tenantId: string; values: SettingValues; chosen: SettingName[]; actorId: string }

export interface TenantSettingsRepository {
  /** Read one tenant's settings row; undefined when the tenant never changed a setting. */
  find(tenantId: string, tx?: TenantTx): Promise<SettingsRecord | undefined>;
  /** Make or replace the row inside the caller's transaction (the transaction of the tenant repository). */
  save(tx: TenantTx, input: SettingsToSave): Promise<SettingsRecord>;
}
