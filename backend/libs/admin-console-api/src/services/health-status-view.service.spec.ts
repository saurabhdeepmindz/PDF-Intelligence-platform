/**
 * @file    health-status-view.service.spec.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * Tests of the health service. In plain words: the platform side sees everything, a tenant sees only its own work, other roles are refused, the scheduled job records points and sends alerts.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ADM01-009
 * @ac       AC-ADM-12, AC-SEC-PADM-17-01, AC-SEC-PADM-17-02, AC-SEC-PADM-17-03, AC-SEC-PADM-17-04, AC-SEC-PADM-17-05
 * @contract API-AUD-06
 * @subtask  ST-ADM01-009-BE-02
 */


import { RequestValidator } from '@pdf/security';
import { InMemoryHealth } from '../testing/in-memory-health';
import { HealthStatusViewService } from './health-status-view.service';

const ADMIN = { userId: '00000000-0000-4000-8000-0000000000a0', tenantId: 'platform', role: 'A3' };
const T1 = { userId: '00000000-0000-4000-8000-0000000000a1', tenantId: '00000000-0000-4000-8000-000000000001', role: 'A4' };
const T2 = '00000000-0000-4000-8000-000000000002';
const NOW = new Date('2026-12-14T10:00:00Z');
const busy = { queued: 4, running: 1, completed1h: 20, failed1h: 2, oldestWaitSeconds: 30 };
function build() {
  const repo = new InMemoryHealth();
  const rows: Record<string, unknown>[] = [];
  const sent: unknown[][] = [];
  const audit = { write: async (e: unknown) => { rows.push(e as Record<string, unknown>); } };
  const service = new HealthStatusViewService(repo, new RequestValidator(), audit, { raise: async (a) => { sent.push(a); } }, () => NOW);
  return { repo, rows, sent, service };
}
const code = (p: Promise<unknown>) => p.then(() => 'OK', (e: Error) => e.message);

describe('getPlatformHealth (API-AUD-06)', () => {
  it('shows the platform side the whole platform: parts, counts, busiest tenants and one status', async () => {
    const s = build();
    s.repo.platform = busy;
    s.repo.byTenant = { [T1.tenantId]: { ...busy, queued: 3 }, [T2]: { ...busy, queued: 9 } };
    const v = await s.service.getPlatformHealth(ADMIN, {});
    expect(v.scope).toBe('platform');
    expect(v.status).toBe('ok');
    expect(v.components?.map((c) => [c.name, c.state])).toEqual([['api', 'up'], ['database', 'up'], ['queue', 'unknown'], ['workers', 'unknown']]);
    expect(v.work).toMatchObject({ queued: 4, failureRate: 0.091, perMinute: 0.37 });
    expect(v.tenants?.map((t) => t.tenantId)).toEqual([T2, T1.tenantId]);
  });
  it('shows a tenant administrator only the work of its own tenant, with no parts and no other tenant', async () => {
    const s = build();
    s.repo.platform = { ...busy, queued: 700 };
    s.repo.byTenant = { [T1.tenantId]: busy, [T2]: { ...busy, queued: 9 } };
    const v = await s.service.getPlatformHealth(T1, {});
    expect(v).toMatchObject({ scope: 'tenant', status: 'ok', work: { queued: 4 } });
    expect(v.components).toBeUndefined();
    expect(v.tenants).toBeUndefined();
    expect(JSON.stringify(v)).not.toContain(T2);
  });
  it('turns degraded on a deep queue and down when the database does not answer', async () => {
    const s = build();
    s.repo.platform = { ...busy, queued: 900 };
    expect((await s.service.getPlatformHealth(ADMIN, {})).status).toBe('degraded');
    s.repo.up = false;
    const v = await s.service.getPlatformHealth(ADMIN, {});
    expect(v.status).toBe('down');
    expect(v.alerts.map((a) => a.code)).toContain('COMPONENT_DOWN_DATABASE');
  });
  it('refuses other roles and unknown query fields, and audits without values', async () => {
    const s = build();
    expect(await code(s.service.getPlatformHealth({ ...T1, role: 'A5' }, {}))).toBe('FORBIDDEN');
    expect(await code(s.service.getPlatformHealth(ADMIN, { tenant_id: T2 }))).toBe('VALIDATION_FAILED');
    expect(s.rows.map((r) => [r.action, r.result])).toEqual([['health.refused', 'refused'], ['health.refused', 'refused']]);
    expect(JSON.stringify(s.rows)).not.toContain(T2);
  });
  it('shows the last points of history, newest first', async () => {
    const s = build();
    await s.service.recordSnapshot();
    const v = await s.service.getPlatformHealth(ADMIN, {});
    expect(v.history).toHaveLength(1);
    expect(v.history[0].takenAt).toEqual(NOW);
  });
});

describe('recordSnapshot', () => {
  it('saves one point for the platform and one for each tenant with work', async () => {
    const s = build();
    s.repo.platform = busy;
    s.repo.byTenant = { [T1.tenantId]: busy, [T2]: { ...busy, queued: 0, running: 0 } };
    expect((await s.service.recordSnapshot()).points).toBe(2);
    expect(s.repo.snapshots.map((p) => p.tenantId)).toEqual([undefined, T1.tenantId]);
  });
  it('sends the alerts and writes one audit entry with the codes only', async () => {
    const s = build();
    s.repo.platform = { ...busy, queued: 900 };
    const r = await s.service.recordSnapshot();
    expect(r.alerts.map((a) => a.code)).toEqual(['QUEUE_DEEP']);
    expect(s.sent).toHaveLength(1);
    expect(s.rows).toEqual([{ actorId: 'system', action: 'health.alert_raised', tenantId: 'platform', result: 'success', detail: { codes: ['QUEUE_DEEP'] } }]);
  });
  it('sends nothing when all is well, and a failing channel does not stop the point being saved', async () => {
    const s = build();
    await s.service.recordSnapshot();
    expect(s.sent).toEqual([]);
    const repo = new InMemoryHealth();
    repo.platform = { ...busy, queued: 900 };
    const svc = new HealthStatusViewService(repo, new RequestValidator(), { write: async () => undefined }, { raise: async () => { throw new Error('down'); } }, () => NOW);
    await svc.recordSnapshot();
    expect(repo.snapshots).toHaveLength(1);
  });
  it('removes points older than seven days', async () => {
    const s = build();
    s.repo.snapshots = [{ id: 'old', takenAt: new Date('2026-12-01T00:00:00Z'), queued: 0, running: 0, completed1h: 0, failed1h: 0, oldestWaitSeconds: 0, alerts: [] }];
    await s.service.recordSnapshot();
    expect(s.repo.snapshots.map((p) => p.id)).not.toContain('old');
  });
});
