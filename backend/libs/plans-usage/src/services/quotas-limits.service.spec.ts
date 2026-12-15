/**
 * @file    quotas-limits.service.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the quota service. In plain words: a platform administrator sets limits of any tenant, a tenant administrator reads only its own, refusals are audited, a repeat changes nothing twice, and the use check blocks past the hard limit with the way to raise it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-005
 * @ac       AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-04, API-USG-05
 * @subtask  ST-USG01-005-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryQuotas } from '../testing/in-memory-quotas';
import { LimitReached, QuotasLimitsService } from './quotas-limits.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = '00000000-0000-4000-8000-000000000002';
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const keyed = new Map<string, unknown>();
const idem = { intercept: async <T>(t: string, k: string | undefined, run: () => Promise<T>): Promise<T> => { const id = `${t}:${k}`; if (keyed.has(id)) return keyed.get(id) as T; const r = await run(); keyed.set(id, r); return r; } };
function build(plan: Record<string, number> = { documents_per_month: 100, storage_gb: 10 }) {
  keyed.clear();
  const repo = new InMemoryQuotas();
  repo.tenants = new Set([T1.tenantId, T2]);
  const rows: Record<string, unknown>[] = [];
  const warned: unknown[] = [];
  const audit = { write: async (e: unknown) => { rows.push(e as Record<string, unknown>); } };
  const service = new QuotasLimitsService(repo, { limitsOf: async () => plan }, new RequestValidator(), audit, idem, { warn: async (t, d) => { warned.push([t, d.key]); } });
  return { repo, rows, warned, service };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('getTenantQuota (API-USG-04)', () => {
  it('shows the plan limits with their source and no use yet', async () => {
    const s = build();
    const q = await s.service.getTenantQuota(ADMIN, { tenant_id: T1.tenantId });
    expect(q.limits.map((l) => [l.key, l.hard, l.soft, l.hardSource, l.used])).toEqual([['documents_per_month', 100, 80, 'plan', null], ['storage_gb', 10, 8, 'plan', null]]);
  });
  it('lets a tenant administrator read its own tenant and answers not found for another', async () => {
    const s = build();
    expect((await s.service.getTenantQuota(T1, { tenant_id: T1.tenantId })).tenantId).toBe(T1.tenantId);
    expect(await code(s.service.getTenantQuota(T1, { tenant_id: T2 }))).toBe('NOT_FOUND');
    expect(await code(s.service.getTenantQuota(ADMIN, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }))).toBe('NOT_FOUND');
    expect(s.rows.filter((r) => r.result === 'refused')).toHaveLength(2);
  });
  it('refuses other roles and a bad identifier', async () => {
    const s = build();
    expect(await code(s.service.getTenantQuota(OTHER, { tenant_id: T1.tenantId }))).toBe('FORBIDDEN');
    expect(await code(s.service.getTenantQuota(ADMIN, { tenant_id: 'nope' }))).toBe('VALIDATION_FAILED');
  });
});

describe('setTenantQuota (API-USG-05)', () => {
  it('sets limits for one tenant on top of the plan and audits the names only', async () => {
    const s = build();
    const q = await s.service.setTenantQuota(ADMIN, { tenant_id: T1.tenantId }, { limits: { storage_gb: { hard: 50, soft: 40 } } });
    expect(q.limits.find((l) => l.key === 'storage_gb')).toMatchObject({ hard: 50, soft: 40, hardSource: 'tenant' });
    expect((await s.service.getTenantQuota(ADMIN, { tenant_id: T2 })).limits[1]).toMatchObject({ hard: 10, hardSource: 'plan' });
    expect(s.rows).toEqual([{ actorId: ADMIN.userId, action: 'quota.changed', tenantId: T1.tenantId, result: 'success', detail: { tenant_id: T1.tenantId, limits: ['storage_gb'] } }]);
  });
  it('goes back to the plan with an empty list', async () => {
    const s = build();
    await s.service.setTenantQuota(ADMIN, { tenant_id: T1.tenantId }, { limits: { storage_gb: { hard: 50 } } });
    const q = await s.service.setTenantQuota(ADMIN, { tenant_id: T1.tenantId }, { limits: {} });
    expect(q.limits.find((l) => l.key === 'storage_gb')?.hardSource).toBe('plan');
  });
  it('refuses a tenant administrator, an unknown tenant, a soft limit above the plan hard limit, and a bad body', async () => {
    const s = build();
    expect(await code(s.service.setTenantQuota(T1, { tenant_id: T1.tenantId }, { limits: {} }))).toBe('FORBIDDEN');
    expect(await code(s.service.setTenantQuota(ADMIN, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }, { limits: {} }))).toBe('NOT_FOUND');
    expect(await code(s.service.setTenantQuota(ADMIN, { tenant_id: T1.tenantId }, { limits: { storage_gb: { soft: 11 } } }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.setTenantQuota(ADMIN, { tenant_id: T1.tenantId }, { limits: { storage_gb: { hard: 0 } } }))).toBe('VALIDATION_FAILED');
    expect(s.repo.rows.size).toBe(0);
    expect(s.rows.every((r) => r.result === 'refused')).toBe(true);
  });
  it('leaves nothing behind when the write fails', async () => {
    const s = build();
    s.repo.failSave = true;
    expect(await code(s.service.setTenantQuota(ADMIN, { tenant_id: T1.tenantId }, { limits: { storage_gb: { hard: 5 } } }))).toBe('DISK_FULL');
    expect(s.repo.rows.size).toBe(0);
    expect(s.rows.filter((r) => r.action === 'quota.changed')).toHaveLength(0);
  });
  it('has no second effect for a repeated key', async () => {
    const s = build();
    await s.service.setTenantQuota(ADMIN, { tenant_id: T1.tenantId }, { limits: { storage_gb: { hard: 5 } } }, 'k1');
    await s.service.setTenantQuota(ADMIN, { tenant_id: T1.tenantId }, { limits: { storage_gb: { hard: 5 } } }, 'k1');
    expect(s.rows.filter((r) => r.action === 'quota.changed')).toHaveLength(1);
  });
});

describe('use shown in the quota', () => {
  it('fills in the use of this month where the measure is counted, and leaves the rest empty', async () => {
    const s = build({ documents_per_month: 100, storage_gb: 10, api_requests_per_minute: 60 });
    const svc = new QuotasLimitsService(s.repo, { limitsOf: async () => ({ documents_per_month: 100, storage_gb: 10, api_requests_per_minute: 60 }) }, new RequestValidator(), { write: async () => undefined }, idem, { warn: async () => undefined },
      { totals: async () => ({ documents: 42, storage_mb: 1500 }) }, () => new Date('2026-12-14T10:00:00Z'));
    const q = await svc.getTenantQuota(ADMIN, { tenant_id: T1.tenantId });
    expect(Object.fromEntries(q.limits.map((l) => [l.key, l.used]))).toEqual({ documents_per_month: 42, storage_gb: 2, api_requests_per_minute: null });
    expect((await svc.limitsFor(T1.tenantId)).every((l) => !('used' in l))).toBe(true);
  });
});

describe('checkUse', () => {
  it('lets use below the limits go on without a warning', async () => {
    const s = build();
    expect((await s.service.checkUse(T1.tenantId, 'documents_per_month', 10)).state).toBe('ok');
    expect(s.warned).toEqual([]);
  });
  it('warns the tenant administrator at the soft limit and still lets the request go on', async () => {
    const s = build();
    expect((await s.service.checkUse(T1.tenantId, 'documents_per_month', 85)).state).toBe('warn');
    expect(s.warned).toEqual([[T1.tenantId, 'documents_per_month']]);
  });
  it('refuses past the hard limit with the limit named and how to raise it, and audits it', async () => {
    const s = build();
    const e = await s.service.checkUse(T1.tenantId, 'documents_per_month', 100).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(LimitReached);
    expect((e as LimitReached).hint).toContain('documents_per_month');
    expect((e as LimitReached).hint).toContain('raise');
    expect(s.rows[0]).toMatchObject({ action: 'quota.blocked', result: 'refused', detail: { limit: 'documents_per_month', hard: 100 } });
  });
  it('does not check a measure that has no limit, and a failing warning does not stop the work', async () => {
    const s = build();
    expect((await s.service.checkUse(T1.tenantId, 'api_requests_per_minute', 1e6)).state).toBe('ok');
    const svc = new QuotasLimitsService(s.repo, { limitsOf: async () => ({ documents_per_month: 10 }) }, new RequestValidator(), { write: async () => undefined }, idem, { warn: async () => { throw new Error('mail down'); } });
    expect((await svc.checkUse(T1.tenantId, 'documents_per_month', 9)).state).toBe('warn');
  });
  it('uses the limits of the tenant when they are set', async () => {
    const s = build();
    await s.service.setTenantQuota(ADMIN, { tenant_id: T1.tenantId }, { limits: { documents_per_month: { hard: 5 } } });
    expect(await code(s.service.checkUse(T1.tenantId, 'documents_per_month', 5))).toBe('LIMIT_REACHED');
  });
});
