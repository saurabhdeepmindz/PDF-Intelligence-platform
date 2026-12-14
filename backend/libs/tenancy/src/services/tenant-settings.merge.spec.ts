/**
 * @file    tenant-settings.merge.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the settings merge. In plain words: these tests prove that a setting not chosen shows the platform default as a default (FR-154.2), and that a change lists the old and new value (FR-154.4).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-TEN01-006
 * @subtask  ST-TEN01-006-BE-02
@tc       TC-TEN01-006-S01 to S05, J01, P01
 * @ac       AC-TEN-07, AC-SEC-PADM-05-01 to AC-SEC-PADM-05-05
 * @contract API-TEN-04, API-TEN-09, API-TEN-10, API-TEN-18
 */

import { PLATFORM_DEFAULTS } from '../tenant-settings-rules';
import { applySettingsPatch, effectiveSettings } from './tenant-settings.merge';

describe('effectiveSettings', () => {
  it('FR-154.2: with no row every setting is the platform default and says so', () => {
    const e = effectiveSettings(undefined);
    expect(e.values).toEqual(PLATFORM_DEFAULTS);
    expect(new Set(Object.values(e.sources))).toEqual(new Set(['platform_default']));
  });
  it('a chosen value wins; the rest follow the default as it is now', () => {
    const row = { tenantId: 't', values: { ...PLATFORM_DEFAULTS, max_console_users: 7, product_name: 'Old default' }, chosen: ['max_console_users' as const], updatedAt: new Date(), updatedBy: 'u' };
    const e = effectiveSettings(row);
    expect(e.values.max_console_users).toBe(7);
    expect(e.values.product_name).toBe(PLATFORM_DEFAULTS.product_name);
    expect(e.sources.max_console_users).toBe('tenant');
    expect(e.sources.product_name).toBe('platform_default');
  });
});

describe('applySettingsPatch', () => {
  it('FR-154.4: lists the old and the new value of each change, and only real changes', () => {
    const r = applySettingsPatch(effectiveSettings(undefined), { values: { max_console_users: 10 }, reset: [] });
    expect(r.changes).toEqual([{ setting: 'max_console_users', old: 50, new: 10 }]);
    expect(r.chosen).toEqual(['max_console_users']);
  });
  it('a reset sends a chosen setting back to the platform default', () => {
    const first = applySettingsPatch(effectiveSettings(undefined), { values: { product_name: 'Alpha' }, reset: [] });
    const row = { tenantId: 't', values: first.values, chosen: first.chosen, updatedAt: new Date(), updatedBy: 'u' };
    const back = applySettingsPatch(effectiveSettings(row), { values: {}, reset: ['product_name'] });
    expect(back.changes).toEqual([{ setting: 'product_name', old: 'Alpha', new: PLATFORM_DEFAULTS.product_name }]);
    expect(back.chosen).toEqual([]);
  });
  it('sending the value a tenant already has changes nothing', () => {
    const first = applySettingsPatch(effectiveSettings(undefined), { values: { max_console_users: 10 }, reset: [] });
    const row = { tenantId: 't', values: first.values, chosen: first.chosen, updatedAt: new Date(), updatedBy: 'u' };
    expect(applySettingsPatch(effectiveSettings(row), { values: { max_console_users: 10 }, reset: [] }).changes).toEqual([]);
  });
});
