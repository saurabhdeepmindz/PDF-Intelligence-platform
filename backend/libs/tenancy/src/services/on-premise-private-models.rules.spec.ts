/**
 * @file    on-premise-private-models.rules.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the private models rules. In plain words: these tests prove the tenant setting decides every time, a refusal is recorded without a network call, an unreadable setting refuses, and tenants do not affect each other.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-005-S02
 * @story    US-AIG01-005
 * @ac       AC-AIG-04, AC-AIG-05, AC-SEC-PADM-10-01, AC-SEC-PADM-10-03
 * @contract none
 * @subtask  ST-AIG01-005-BE-01
 */

import { InMemorySettingsRepository } from '../testing/in-memory-settings-repository';
import { PLATFORM_DEFAULTS } from '../tenant-settings-rules';
import { OnPremisePrivateModelsRules } from './on-premise-private-models.rules';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const cloud = { id: 'c1', kind: 'cloud' as const, enabled: true };
const local = { id: 'l1', kind: 'local' as const, enabled: true };

async function build() {
  const settings = new InMemorySettingsRepository();
  const rows: Record<string, unknown>[] = [];
  const rules = new OnPremisePrivateModelsRules(settings, { write: async (e) => { rows.push(e as unknown as Record<string, unknown>); } });
  const set = (tenantId: string, on: boolean) => settings.save({ kind: 'tenant-tx' }, { tenantId, values: { ...PLATFORM_DEFAULTS, ai_private_models_only: on }, chosen: ['ai_private_models_only'], actorId: 'a' });
  return { settings, rows, rules, set };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('OnPremisePrivateModelsRules', () => {
  it('a tenant with no setting may use any provider', async () => {
    const { rules } = await build();
    expect(await rules.privateOnly(T1)).toBe(false);
    expect(await code(rules.checkFR168_3(T1, cloud))).toBe('OK');
  });
  it('a private-only tenant is refused a cloud provider before any call, and the refusal is recorded with provider and tenant', async () => {
    const { rules, set, rows } = await build();
    await set(T1, true);
    expect(await code(rules.checkFR168_3(T1, cloud))).toBe('PRIVATE_MODELS_ONLY');
    expect(await code(rules.checkFR168_3(T1, local))).toBe('OK');
    expect(rows).toEqual([expect.objectContaining({ action: 'ai.outside_call_refused', tenantId: T1, targetId: 'c1', result: 'refused', detail: { reason: 'PRIVATE_MODELS_ONLY', kind: 'cloud' } })]);
  });
  it('the setting is read each time and belongs to one tenant', async () => {
    const { rules, set } = await build();
    await set(T1, true);
    expect(await code(rules.checkFR168_3(T2, cloud))).toBe('OK');
    await set(T1, false);
    expect(await code(rules.checkFR168_3(T1, cloud))).toBe('OK');
    await set(T1, true);
    expect(await code(rules.checkFR168_3(T1, cloud))).toBe('PRIVATE_MODELS_ONLY');
  });
  it('an unreadable setting or a bad tenant id counts as private-only (fail closed)', async () => {
    const { rules, settings } = await build();
    settings.find = async () => { throw new Error('DB_DOWN'); };
    expect(await rules.privateOnly(T1)).toBe(true);
    expect(await code(rules.checkFR168_3(T1, cloud))).toBe('PRIVATE_MODELS_ONLY');
    expect(await (await build()).rules.privateOnly('not-a-tenant')).toBe(true);
  });
  it('lists the usable providers and the less capable features', async () => {
    const { rules, set } = await build();
    await set(T1, true);
    expect((await rules.checkFR168_2(T1, [cloud, local])).map((p) => p.id)).toEqual(['l1']);
    expect((await rules.checkFR168_2(T2, [cloud, local])).map((p) => p.id)).toEqual(['c1', 'l1']);
    expect(rules.checkFR168_4({ vision: false, contextTokens: 8000, jsonMode: true, multilingual: true }).map((n) => n.feature)).toEqual(['Pages that are pictures', 'Long documents']);
  });
});
