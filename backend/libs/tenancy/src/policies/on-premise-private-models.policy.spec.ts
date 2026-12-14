/**
 * @file    on-premise-private-models.policy.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the private models policy. In plain words: these tests prove a cloud provider is refused for a private-only tenant, a local one is not, and the less capable features are named.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-005-S01
 * @story    US-AIG01-005
 * @ac       AC-AIG-04, AC-AIG-05, AC-SEC-PADM-10-01, AC-SEC-PADM-10-03
 * @contract none
 * @subtask  ST-AIG01-005-BE-02
 */

import { OnPremisePrivateModelsPolicy } from './on-premise-private-models.policy';

const p = new OnPremisePrivateModelsPolicy();
const cloud = { id: 'c1', kind: 'cloud' as const, enabled: true };
const local = { id: 'l1', kind: 'local' as const, enabled: true };

describe('OnPremisePrivateModelsPolicy', () => {
  it('a private-only tenant may use a local model and no cloud provider', () => {
    expect(p.decide(true, local)).toEqual({ allowed: true });
    expect(p.decide(true, cloud)).toEqual({ allowed: false, reason: 'PRIVATE_MODELS_ONLY' });
    expect(p.decide(false, cloud)).toEqual({ allowed: true });
  });
  it('a disabled provider is never allowed', () => {
    expect(p.decide(false, { ...local, enabled: false })).toEqual({ allowed: false, reason: 'PROVIDER_DISABLED' });
    expect(p.decide(true, { ...cloud, enabled: false })).toEqual({ allowed: false, reason: 'PROVIDER_DISABLED' });
  });
  it('lists only the usable providers, in order', () => {
    const all = [cloud, local, { id: 'l2', kind: 'local' as const, enabled: false }];
    expect(p.usable(true, all).map((x) => x.id)).toEqual(['l1']);
    expect(p.usable(false, all).map((x) => x.id)).toEqual(['c1', 'l1']);
  });
  it('names what a private model does less well, and nothing for a strong one', () => {
    const strong = { vision: true, contextTokens: 128_000, jsonMode: true, multilingual: true };
    expect(p.lessCapable(strong)).toEqual([]);
    const weak = { vision: false, contextTokens: 8_000, jsonMode: false, multilingual: false };
    expect(p.lessCapable(weak).map((n) => n.feature)).toEqual(['Pages that are pictures', 'Long documents', 'Structured results', 'Documents in other languages']);
    expect(p.lessCapable({ ...strong, contextTokens: 31_999 }).map((n) => n.feature)).toEqual(['Long documents']);
    expect(p.lessCapable({ ...strong, contextTokens: 32_000 })).toEqual([]);
  });
});
