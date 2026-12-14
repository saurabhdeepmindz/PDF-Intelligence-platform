/**
 * @file    key-rules.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the key rules. In plain words: these tests prove which keys pass the test check, that a wrong request is refused with the field named and no value, and that masking shows only four characters.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-009-S02, S03
 * @story    US-TEN01-009
 * @ac       AC-TEN-15, AC-TEN-16, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
 * @contract API-TEN-13
 * @subtask  ST-TEN01-009-BE-04
 */

import { RequestValidator } from '@pdf/security';
import { checkKeyRequest, keyProblem, maskRef, withdrawalImpact } from './key-rules';

const v = new RequestValidator();
const GOOD_DATA = Buffer.alloc(32, 7).toString('base64');
const PROVIDER_KEY = 'sk-test-0123456789abcdefghij';
const fieldsOf = (input: unknown): string[] => { try { checkKeyRequest(v, input); return []; } catch (e) { return (e as { fields: { field: string }[] }).fields.map((f) => f.field); } };

describe('keyProblem (the test check)', () => {
  it('accepts a base64 256-bit data key and a long enough provider key', () => {
    expect(keyProblem('data', GOOD_DATA)).toBeUndefined();
    expect(keyProblem('provider', PROVIDER_KEY)).toBeUndefined();
  });
  it('refuses a data key that is not 32 bytes of base64, and a short provider key, saying why', () => {
    expect(keyProblem('data', Buffer.alloc(16).toString('base64'))).toContain('32 bytes');
    expect(keyProblem('data', 'not base64 !!!!!!!!!!!!!')).toContain('32 bytes');
    expect(keyProblem('provider', 'short-key-123456')).toContain('too short');
  });
});

describe('checkKeyRequest', () => {
  it('accepts setting a data key, setting a provider key and withdrawing', () => {
    expect(checkKeyRequest(v, { purpose: 'data', action: 'set', key: GOOD_DATA }).purpose).toBe('data');
    expect(checkKeyRequest(v, { purpose: 'provider', action: 'set', provider: 'openai', key: PROVIDER_KEY }).provider).toBe('openai');
    expect(checkKeyRequest(v, { purpose: 'provider', action: 'withdraw', provider: 'openai' }).action).toBe('withdraw');
  });
  it('S02: refuses wrong combinations and names the field', () => {
    expect(fieldsOf({ purpose: 'data', action: 'set' })).toEqual(['key']);
    expect(fieldsOf({ purpose: 'provider', action: 'set', key: PROVIDER_KEY })).toEqual(['provider']);
    expect(fieldsOf({ purpose: 'data', action: 'set', provider: 'openai', key: GOOD_DATA })).toEqual(['provider']);
    expect(fieldsOf({ purpose: 'data', action: 'withdraw', key: GOOD_DATA })).toEqual(['key']);
    expect(fieldsOf({ purpose: 'data', action: 'set', key: 'AAAA' })).toEqual(['key']);
    expect(fieldsOf({ purpose: 'vault', action: 'set', extra: 1 }).sort()).toEqual(['extra', 'purpose']);
  });
  it('S03: a key in the wrong form (spaces, quotes, newline) never gets through', () => {
    expect(fieldsOf({ purpose: 'provider', action: 'set', provider: 'x y', key: PROVIDER_KEY })).toEqual(['provider']);
    expect(fieldsOf({ purpose: 'provider', action: 'set', provider: 'openai', key: 'sk with spaces 0123456789' })).toEqual(['key']);
    expect(fieldsOf({ purpose: 'provider', action: 'set', provider: 'openai', key: 'sk-0123456789\nabcdefghij' })).toEqual(['key']);
  });
  it('the error never carries the key', () => {
    try { checkKeyRequest(v, { purpose: 'data', action: 'set', key: 'SECRETSECRETSECRETSECRET' }); } catch (e) { expect(JSON.stringify(e) + String(e)).not.toContain('SECRETSECRET'); }
  });
});

describe('masking and wording', () => {
  it('AC-TEN-15: a reference is shown with only its last four characters', () => {
    expect(maskRef('kms-0001-000042')).toBe('****0042');
  });
  it('AC-TEN-16: the withdrawal says what becomes unavailable', () => {
    expect(withdrawalImpact('data')).toContain('can no longer be read');
    expect(withdrawalImpact('provider', 'openai')).toContain('"openai"');
  });
});
