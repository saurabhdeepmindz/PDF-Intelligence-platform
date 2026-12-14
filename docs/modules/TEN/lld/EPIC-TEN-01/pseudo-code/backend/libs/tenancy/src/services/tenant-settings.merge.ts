/**
 * @file    tenant-settings.merge.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Pure functions that work out the effective settings and the change. In plain words: merge what the tenant chose with the platform defaults, and list what a change alters (old and new value) for the audit entry (FR-154.2, FR-154.4).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/tenant-settings.merge.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-006
 * @subtask ST-TEN01-006-BE-02
 */

import { PLATFORM_DEFAULTS, SETTING_NAMES } from '../tenant-settings-rules';
import type { SettingName, SettingValues, SettingsPatch } from '../tenant-settings-rules';
import type { SettingsRecord } from '../repositories/tenant-level-configuration';

export type SettingSource = 'tenant' | 'platform_default';
export interface EffectiveSettings {
  values: SettingValues;
  sources: Record<SettingName, SettingSource>;
  updatedAt?: Date;
}
export interface SettingChange { setting: SettingName; old: unknown; new: unknown }

/** Values the tenant chose win; every other setting takes the platform default as it is now. */
export function effectiveSettings(row: SettingsRecord | undefined): EffectiveSettings {
  const chosen = new Set<SettingName>(row?.chosen ?? []);
  const values = Object.fromEntries(SETTING_NAMES.map((n) => [n, chosen.has(n) && row ? row.values[n] : PLATFORM_DEFAULTS[n]])) as unknown as SettingValues;
  const sources = Object.fromEntries(SETTING_NAMES.map((n) => [n, chosen.has(n) ? 'tenant' : 'platform_default'])) as Record<SettingName, SettingSource>;
  return { values, sources, updatedAt: row?.updatedAt };
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Apply a change to the effective settings: the new values, the chosen list and what really changed (old and new). */
export function applySettingsPatch(current: EffectiveSettings, patch: SettingsPatch): { values: SettingValues; chosen: SettingName[]; changes: SettingChange[] } {
  const values = { ...current.values } as Record<SettingName, unknown>;
  const chosen = new Set<SettingName>(SETTING_NAMES.filter((n) => current.sources[n] === 'tenant'));
  const changes: SettingChange[] = [];
  const set = (name: SettingName, next: unknown, choose: boolean): void => {
    if (!same(values[name], next) || chosen.has(name) !== choose) changes.push({ setting: name, old: values[name], new: next });
    values[name] = next;
    if (choose) chosen.add(name); else chosen.delete(name);
  };
  for (const name of SETTING_NAMES) if (patch.values[name] !== undefined) set(name, patch.values[name], true);
  for (const name of patch.reset) set(name, PLATFORM_DEFAULTS[name], false);
  return { values: values as unknown as SettingValues, chosen: SETTING_NAMES.filter((n) => chosen.has(n)), changes };
}
