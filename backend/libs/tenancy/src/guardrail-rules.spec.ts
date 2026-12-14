/**
 * @file    guardrail-rules.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the guardrail field rules. In plain words: these tests prove which bodies are accepted, that unknown or repeated entries are refused, and that a tenant can only make the platform floor stricter.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-012
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-15, API-AIG-16
 * @tc       TC-AIG01-012-S02
 * @subtask  ST-AIG01-012-BE-04
 */


import { RequestValidator } from '@pdf/security';
import { DEFAULT_GUARDRAILS, applyChange, checkGuardrails, effectiveGuardrails } from './guardrail-rules';

const v = new RequestValidator();
const fields = (input: unknown): string[] => { try { checkGuardrails(v, input); return []; } catch (e) { return ((e as { fields?: { field: string }[] }).fields ?? []).map((f) => f.field); } };

describe('checkGuardrails', () => {
  it('accepts any of the four settings', () => {
    expect(checkGuardrails(v, { filter_rules: [{ category: 'credentials', action: 'block' }], masking_on: true, masked_fields: ['phone', 'email'], hidden_instructions_action: 'block' }))
      .toEqual({ filterRules: [{ category: 'credentials', action: 'block' }], maskingOn: true, maskedFields: ['phone', 'email'], hiddenInstructionsAction: 'block' });
    expect(checkGuardrails(v, { filter_rules: [] })).toEqual({ filterRules: [] });
  });
  it('refuses an empty body, unknown fields, a wrong type and a null', () => {
    expect(fields({})).toEqual(['(body)']);
    expect(fields({ colour: 1 })).toEqual(['colour']);
    expect(fields({ masking_on: 'yes' })).toEqual(['masking_on']);
    expect(fields({ hidden_instructions_action: null })).toEqual(['hidden_instructions_action']);
    expect(fields('x')).not.toEqual([]);
  });
  it('names the entry that is wrong in a list', () => {
    expect(fields({ filter_rules: 'x' })).toEqual(['filter_rules']);
    expect(fields({ filter_rules: ['x'] })).toEqual(['filter_rules[0]']);
    expect(fields({ filter_rules: [{ category: 'rude', action: 'block' }] })).toEqual(['filter_rules[0].category']);
    expect(fields({ filter_rules: [{ category: 'credentials', action: 'block' }, { category: 'credentials', action: 'flag' }] })).toEqual(['filter_rules[1]']);
    expect(fields({ filter_rules: [{ category: 'credentials', action: 'block', extra: 1 }] })).toEqual(['filter_rules[0].extra']);
    expect(fields({ filter_rules: Array(5).fill({ category: 'credentials', action: 'block' }) })).toEqual(['filter_rules']);
    expect(fields({ masked_fields: ['fax'] })).toEqual(['masked_fields']);
    expect(fields({ masked_fields: ['phone', 'phone'] })).toEqual(['masked_fields']);
    expect(fields({ masked_fields: 'phone' })).toEqual(['masked_fields']);
  });
});

describe('applyChange', () => {
  it('keeps what the change does not name', () => {
    const a = applyChange(DEFAULT_GUARDRAILS, { maskingOn: true, maskedFields: ['phone'] });
    expect(applyChange(a, { hiddenInstructionsAction: 'block' })).toMatchObject({ maskingOn: true, maskedFields: ['phone'], hiddenInstructionsAction: 'block' });
  });
  it('refuses masking on without a kind to mask', () => {
    expect(() => applyChange(DEFAULT_GUARDRAILS, { maskingOn: true })).toThrow('VALIDATION_FAILED');
    expect(() => applyChange({ ...DEFAULT_GUARDRAILS, maskingOn: true, maskedFields: ['email'] }, { maskedFields: [] })).toThrow('VALIDATION_FAILED');
  });
});

describe('effectiveGuardrails', () => {
  const platform = { filterRules: [{ category: 'credentials' as const, action: 'flag' as const }], maskingOn: true, maskedFields: ['email' as const], hiddenInstructionsAction: 'flag' as const };
  it('is the platform setting when the tenant has none', () => { expect(effectiveGuardrails(platform, undefined)).toBe(platform); });
  it('a tenant can only add: block beats flag, kinds are joined, masking stays on, block beats flag for hidden instructions', () => {
    const tenant = { filterRules: [{ category: 'credentials' as const, action: 'block' as const }, { category: 'personal_data' as const, action: 'flag' as const }], maskingOn: false, maskedFields: ['phone' as const], hiddenInstructionsAction: 'block' as const };
    expect(effectiveGuardrails(platform, tenant)).toEqual({ filterRules: [{ category: 'personal_data', action: 'flag' }, { category: 'credentials', action: 'block' }], maskingOn: true, maskedFields: ['email'], hiddenInstructionsAction: 'block' });
  });
  it('a tenant cannot weaken the floor', () => {
    expect(effectiveGuardrails({ ...platform, hiddenInstructionsAction: 'block', filterRules: [{ category: 'credentials', action: 'block' }] }, { ...DEFAULT_GUARDRAILS, filterRules: [{ category: 'credentials', action: 'flag' }] }))
      .toMatchObject({ filterRules: [{ category: 'credentials', action: 'block' }], maskingOn: true, hiddenInstructionsAction: 'block' });
  });
  it('masked kinds of both sides are joined when both have masking on', () => {
    expect(effectiveGuardrails(platform, { ...DEFAULT_GUARDRAILS, maskingOn: true, maskedFields: ['phone'] }).maskedFields).toEqual(['phone', 'email']);
  });
});
