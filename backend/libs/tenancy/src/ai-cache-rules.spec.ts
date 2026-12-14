/**
 * @file    ai-cache-rules.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the cache key rules. In plain words: these tests prove two requests are the same only when tenant, task, prompt version, model and input all match.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-010-S01
 * @story    US-AIG01-010
 * @ac       AC-AIG-14, AC-AIG-15, AC-AIG-16
 * @contract none
 * @subtask  ST-AIG01-010-BE-02
 */


import { cacheKey, expiryOf, resultSize } from './ai-cache-rules';

const BASE = { tenantId: '00000000-0000-4000-8000-000000000001', task: 'extract', promptId: '00000000-0000-4000-a000-000000000001', promptVersion: 1, model: 'gpt-4o', input: 'the same text' };

describe('cache rules', () => {
  it('gives the same key to the same request and a 64 character hash', () => {
    expect(cacheKey({ ...BASE })).toBe(cacheKey({ ...BASE }));
    expect(cacheKey(BASE)).toMatch(/^[0-9a-f]{64}$/);
  });
  it('gives another key when the tenant, task, prompt, prompt version, model or input changes', () => {
    const keys = new Set([cacheKey(BASE)]);
    for (const change of [{ tenantId: '00000000-0000-4000-8000-000000000002' }, { task: 'classify' }, { promptVersion: 2 }, { promptId: '00000000-0000-4000-a000-000000000002' }, { model: 'gpt-4o-mini' }, { input: 'other text' }]) keys.add(cacheKey({ ...BASE, ...change }));
    expect(keys.size).toBe(7);
  });
  it('tells a request without a prompt from one with prompt version 1, and does not mix the parts up', () => {
    expect(cacheKey({ ...BASE, promptId: undefined, promptVersion: undefined })).not.toBe(cacheKey(BASE));
    expect(cacheKey({ ...BASE, model: 'ab', input: 'c' })).not.toBe(cacheKey({ ...BASE, model: 'a', input: 'bc' }));
  });
  it('works out the end of life and the size of a result', () => {
    expect(expiryOf(new Date('2026-12-14T10:00:00Z'), 24).toISOString()).toBe('2026-12-15T10:00:00.000Z');
    expect(resultSize({ a: 'é' })).toBe(Buffer.byteLength('{"a":"é"}'));
    expect(resultSize(undefined)).toBe(0);
  });
});
