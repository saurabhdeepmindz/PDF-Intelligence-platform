/**
 * @file    caching.policy.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Tests of the reuse decisions. In plain words: these tests prove a result is reused only for its own tenant, only while it lives and only while reuse is on.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-010-S02
 * @story    US-AIG01-010
 * @ac       AC-AIG-14, AC-AIG-15, AC-AIG-16
 * @contract none
 * @subtask  ST-AIG01-010-BE-02
 */


import { MAX_RESULT_BYTES } from '../ai-cache-rules';
import { CachingPolicy } from './caching.policy';

const p = new CachingPolicy();
const T1 = '00000000-0000-4000-8000-000000000001';
const NOW = new Date('2026-12-14T10:00:00Z');
const entry = (over: Record<string, unknown> = {}) => ({ tenantId: T1, cacheKey: 'k', task: 'extract', result: { a: 1 }, hits: 0, createdAt: NOW, expiresAt: new Date(NOW.getTime() + 1000), ...over });

describe('CachingPolicy', () => {
  it('reuses a living entry of the same tenant', () => { expect(p.canReuse(T1, 24, entry(), NOW)).toEqual({ reuse: true }); });
  it('does not reuse when reuse is off, the entry is missing, expired (also at the very second) or belongs to another tenant', () => {
    expect(p.canReuse(T1, 0, entry(), NOW)).toEqual({ reuse: false, reason: 'OFF' });
    expect(p.canReuse(T1, 24, undefined, NOW)).toEqual({ reuse: false, reason: 'MISSING' });
    expect(p.canReuse(T1, 24, entry({ expiresAt: NOW }), NOW)).toEqual({ reuse: false, reason: 'EXPIRED' });
    expect(p.canReuse(T1, 24, entry({ expiresAt: new Date(NOW.getTime() - 1) }), NOW)).toEqual({ reuse: false, reason: 'EXPIRED' });
    expect(p.canReuse(T1, 24, entry({ tenantId: '00000000-0000-4000-8000-000000000002' }), NOW)).toEqual({ reuse: false, reason: 'OTHER_TENANT' });
  });
  it('keeps the period inside its limits and falls back to the default for a wrong value', () => {
    expect([p.hoursOf(6), p.hoursOf(0), p.hoursOf(5000), p.hoursOf(undefined), p.hoursOf(-1), p.hoursOf(1.5), p.hoursOf('3')]).toEqual([6, 0, 720, 24, 24, 24, 24]);
  });
  it('stores only a non-empty result within the size limit while reuse is on', () => {
    expect([p.storable(24, { a: 1 }), p.storable(0, { a: 1 }), p.storable(24, null), p.storable(24, undefined), p.storable(24, 'x'.repeat(MAX_RESULT_BYTES))]).toEqual([true, false, false, false, false]);
    expect(p.expiresAt(NOW, 2).toISOString()).toBe('2026-12-14T12:00:00.000Z');
  });
});
