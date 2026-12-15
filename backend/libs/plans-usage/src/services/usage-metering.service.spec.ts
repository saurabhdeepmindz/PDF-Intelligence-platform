/**
 * @file    usage-metering.service.spec.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Tests of the metering service. In plain words: the same source is counted once, a job run again is not counted twice, a platform administrator reads the platform or one tenant, a tenant administrator only its own, and refusals are audited.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-004
 * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-PADM-16-04, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
 * @contract API-USG-06
 * @subtask  ST-USG01-004-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryUsage } from '../testing/in-memory-usage';
import { UsageMeteringService } from './usage-metering.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = '00000000-0000-4000-8000-000000000002';
const OTHER = { userId: 'u', tenantId: T1.tenantId, role: 'A5' };
const NOW = new Date('2026-12-14T10:00:00Z');
const hard = (key: 'documents_per_month' | 'storage_gb', n: number) => ({ key, hard: n, soft: Math.floor(n * 0.8), hardSource: 'plan' as const, softSource: 'plan' as const });
function build() {
  const repo = new InMemoryUsage();
  repo.tenants = new Set([T1.tenantId, T2]);
  const rows: Record<string, unknown>[] = [];
  const audit = { write: async (e: unknown) => { rows.push(e as Record<string, unknown>); } };
  const service = new UsageMeteringService(repo, { limitsFor: async () => [hard('documents_per_month', 10)] }, new RequestValidator(), audit, () => NOW);
  return { repo, rows, service };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);
const doc = (tenantId: string, n: number, quantity = 1) => ({ tenantId, metric: 'documents' as const, quantity, sourceType: 'job' as const, sourceId: `job-${n}` });

describe('record', () => {
  it('counts a source once: a job run again after a fault is not counted twice', async () => {
    const s = build();
    expect(await s.service.record(doc(T1.tenantId, 1))).toBe('counted');
    expect(await s.service.record(doc(T1.tenantId, 1))).toBe('duplicate');
    expect(s.repo.records).toHaveLength(1);
  });
  it('counts the same source for another measure or another tenant', async () => {
    const s = build();
    await s.service.record(doc(T1.tenantId, 1));
    expect(await s.service.record({ ...doc(T1.tenantId, 1), metric: 'pages', quantity: 5 })).toBe('counted');
    expect(await s.service.record(doc(T2, 1))).toBe('counted');
  });
  it('refuses a wrong measure, quantity, source name or tenant, and stores nothing', async () => {
    const s = build();
    expect(await code(s.service.record({ ...doc(T1.tenantId, 1), metric: 'bogus' as never }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.record(doc(T1.tenantId, 1, 0)))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.record(doc(T1.tenantId, 1, 1.5)))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.record({ ...doc(T1.tenantId, 1), sourceId: "x'; DROP TABLE usage_records" }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.record(doc('nope', 1)))).toBe('VALIDATION_FAILED');
    expect(s.repo.records).toHaveLength(0);
  });
});

describe('getUsageSummary (API-USG-06)', () => {
  it('adds up the month of one tenant against its limit, with the number of records behind it', async () => {
    const s = build();
    for (let i = 0; i < 9; i++) await s.service.record(doc(T1.tenantId, i));
    await s.service.record({ ...doc(T1.tenantId, 1), metric: 'ai_tokens', quantity: 1200 });
    const v = await s.service.getUsageSummary(T1, {});
    expect(v).toMatchObject({ scope: 'tenant', tenantId: T1.tenantId, records: 10, period: { label: '2026-12' } });
    expect(v.metrics.find((m) => m.metric === 'documents')).toEqual({ metric: 'documents', used: 9, limit: { hard: 10, soft: 8 }, state: 'warn' });
    expect(v.metrics.find((m) => m.metric === 'ai_tokens')?.used).toBe(1200);
  });
  it('leaves out other months and shows an earlier month on request', async () => {
    const s = build();
    await s.service.record({ ...doc(T1.tenantId, 1), occurredAt: new Date('2026-11-30T23:59:59Z') });
    await s.service.record(doc(T1.tenantId, 2));
    expect((await s.service.getUsageSummary(T1, {})).metrics[0].used).toBe(1);
    expect((await s.service.getUsageSummary(T1, { period: '2026-11' })).metrics[0].used).toBe(1);
  });
  it('shows the platform administrator the totals of the whole platform, or one tenant when named', async () => {
    const s = build();
    await s.service.record(doc(T1.tenantId, 1));
    await s.service.record(doc(T2, 1, 4));
    const all = await s.service.getUsageSummary(ADMIN, {});
    expect(all).toMatchObject({ scope: 'platform' });
    expect(all.tenantId).toBeUndefined();
    expect(all.metrics[0].used).toBe(5);
    expect((await s.service.getUsageSummary(ADMIN, { tenant_id: T2 })).metrics[0].used).toBe(4);
  });
  it('takes the peak of storage for a tenant and adds the peaks of the tenants for the platform', async () => {
    const s = build();
    const st = (t: string, n: number, mb: number) => s.service.record({ tenantId: t, metric: 'storage_mb', quantity: mb, sourceType: 'storage_reading', sourceId: `d${n}` });
    await st(T1.tenantId, 1, 100); await st(T1.tenantId, 2, 300); await st(T1.tenantId, 3, 200); await st(T2, 1, 50);
    expect((await s.service.getUsageSummary(T1, {})).metrics.find((m) => m.metric === 'storage_mb')?.used).toBe(300);
    expect((await s.service.getUsageSummary(ADMIN, {})).metrics.find((m) => m.metric === 'storage_mb')?.used).toBe(350);
  });
  it('shows a tenant administrator only its own tenant and answers not found for another', async () => {
    const s = build();
    await s.service.record(doc(T2, 1));
    expect((await s.service.getUsageSummary(T1, {})).metrics[0].used).toBe(0);
    expect(await code(s.service.getUsageSummary(T1, { tenant_id: T2 }))).toBe('NOT_FOUND');
    expect(await code(s.service.getUsageSummary(ADMIN, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }))).toBe('NOT_FOUND');
  });
  it('refuses other roles, unknown fields and a bad period, each audited without values', async () => {
    const s = build();
    expect(await code(s.service.getUsageSummary(OTHER, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.getUsageSummary(ADMIN, { q: 'x' }))).toBe('VALIDATION_FAILED');
    expect(await code(s.service.getUsageSummary(ADMIN, { period: '2026-13' }))).toBe('VALIDATION_FAILED');
    expect(s.rows).toHaveLength(3);
    expect(s.rows.every((r) => r.action === 'usage.refused' && r.result === 'refused')).toBe(true);
    expect(JSON.stringify(s.rows)).not.toContain('2026-13');
  });
});
