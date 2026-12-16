/**
 * @file    idempotency-rate-limit-headers.service.spec.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Tests of the rate-limit information. In plain words: a tenant sees the limit of its own plan, never another tenant; the platform administrator names the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-011
 * @ac       AC-DEV-31, AC-DEV-32, AC-DEV-33, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03
 * @contract API-DEV-02
 * @subtask  ST-DEV01-011-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { IdempotencyRateLimitHeadersService } from './idempotency-rate-limit-headers.service';

const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const ADMIN = { userId: 'a', tenantId: 'platform', role: 'A3' };
const TA = { userId: 't', tenantId: T1, role: 'A4' };
const OTHER = { userId: 'u', tenantId: T1, role: 'A5' };
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

function build() {
  const written: Record<string, unknown>[] = [];
  const limits = { requestsPerMinute: async (id: string) => (id === T1 ? { hard: 600, soft: 480, source: 'plan' as const } : undefined) };
  const tenants = { tenantExists: async (id: string) => id === T1 || id === T2 };
  const service = new IdempotencyRateLimitHeadersService(limits, tenants, new RequestValidator(), { write: async (e) => { written.push(e as unknown as Record<string, unknown>); } });
  return { service, written };
}

describe('getRateLimits (API-DEV-02)', () => {
  it('shows a tenant administrator the limit of its plan, the window, the headers and the repeat window', async () => {
    const r = await build().service.getRateLimits(TA, {});
    expect(r).toMatchObject({ tenantId: T1, requestsPerMinute: 600, softLimit: 480, source: 'plan', windowSeconds: 60, idempotencyHeader: 'Idempotency-Key', idempotencyWindowHours: 24, appliedPer: ['tenant', 'credential'] });
    expect(r.headers).toEqual(['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'Retry-After']);
  });
  it('shows no number when the plan sets none', async () => {
    expect(await build().service.getRateLimits(ADMIN, { tenant_id: T2 })).toMatchObject({ requestsPerMinute: null, softLimit: null, source: 'none' });
  });
  it('lets the platform administrator name a tenant, and needs the name', async () => {
    const s = build();
    expect((await s.service.getRateLimits(ADMIN, { tenant_id: T1 })).requestsPerMinute).toBe(600);
    expect(await code(s.service.getRateLimits(ADMIN, {}))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.getRateLimits(ADMIN, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }))).toBe('NOT_FOUND');
  });
  it('never shows another tenant to a tenant administrator, and refuses other roles and wrong input', async () => {
    const s = build();
    expect(await code(s.service.getRateLimits(TA, { tenant_id: T2 }))).toBe('NOT_FOUND');
    expect(await code(s.service.getRateLimits(OTHER, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.getRateLimits(TA, { tenant_id: 'x', extra: 1 }))).toBe('VALIDATION_FAILED');
    expect(s.written.every((w) => w.result === 'refused')).toBe(true);
  });
});
