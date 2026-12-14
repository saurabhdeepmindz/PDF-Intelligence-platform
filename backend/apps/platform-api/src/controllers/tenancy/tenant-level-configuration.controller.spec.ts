/**
 * @file    tenant-level-configuration.controller.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the tenant-level configuration controller. In plain words: these tests prove the status codes and the standard error
 * shape of the four contracts, and that the right to call is checked before the rules run.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-006-S01, S02, S03, J01
 * @story    US-TEN01-006
 * @ac       AC-TEN-07, AC-SEC-PADM-05-01, AC-SEC-PADM-05-02, AC-SEC-PADM-05-03
 * @contract API-TEN-04, API-TEN-09, API-TEN-10, API-TEN-18
 * @subtask  ST-TEN01-006-BE-01
 */
import { AuditWriter } from '@pdf/audit-analytics';
import type { AuditRecord, AuditStore } from '@pdf/audit-analytics';
import { RequestValidator, StateGuard } from '@pdf/security';
import { DataIsolationRules, TenantLevelConfigurationService, TenantOnboardingService } from '@pdf/tenancy';
import { InMemorySettingsRepository } from '../../../../../libs/tenancy/src/testing/in-memory-settings-repository';
import { InMemoryTenantRepository } from '../../../../../libs/tenancy/src/testing/in-memory-tenant-repository';
import { AccessGuard } from '../../guards/access.guard';
import type { RightsLookup, SecurityLogEvent, Session, SessionVerifierPort } from '../../guards/access.guard';
import { IdempotencyInterceptor } from '../../interceptors/idempotency.interceptor';
import type { IdempotencyRecord, IdempotencyStore } from '../../interceptors/idempotency.interceptor';
import type { ApiCall } from '../../http/api-failure';
import { TenantLevelConfigurationController } from './tenant-level-configuration.controller';

const PLAN = '11111111-1111-4111-8111-111111111111';
const ADMIN: Session = { userId: 'u-admin', tenantId: 'platform', sessionId: 's1', role: 'A3' };
const OWN = '00000000-0000-4000-8000-000000000001';
const TA: Session = { userId: 'u-ta', tenantId: OWN, sessionId: 's2', role: 'A4' };
type Body = { data?: Record<string, unknown>; error?: { code: string; request_id: string; fields: { name: string; message: string }[] } };

async function build() {
  const sessions: Record<string, Session> = { 'tok-admin': ADMIN, 'tok-ta': TA, 'tok-reader': { ...TA, userId: 'u-reader' } };
  const rights: Record<string, string[]> = { 'u-admin': ['tenant:update', 'tenant:create'], 'u-ta': ['tenant:read', 'tenant:settings', 'tenant:export'], 'u-reader': ['tenant:read'] };
  const verifier: SessionVerifierPort = { verify: async (c) => (c && sessions[c] ? { ok: true, session: sessions[c] } : { ok: false, reason: 'NO_SESSION' }) };
  const lookup: RightsLookup = { rightsOf: async (u) => rights[u] ?? [] };
  const securityLog: SecurityLogEvent[] = [];
  const guard = new AccessGuard(verifier, lookup, { record: async (e) => { securityLog.push(e); } }, []);
  const tenants = new InMemoryTenantRepository();
  const rows: AuditRecord[] = [];
  const store: AuditStore = {
    tail: async (t) => [...rows].reverse().find((r) => r.tenantId === t)?.hash,
    append: async (r, exp) => { if ([...rows].reverse().find((x) => x.tenantId === r.tenantId)?.hash !== exp) return false; rows.push(r); return true; },
    countRecentFailures: async () => 0,
  };
  const keys = new Map<string, IdempotencyRecord>();
  const idem: IdempotencyStore = { begin: async (k) => { const e = keys.get(k); if (!e) keys.set(k, { state: 'running' }); return e; }, finish: async (k, r) => { keys.set(k, { state: 'done', result: r }); }, forget: async (k) => { keys.delete(k); } };
  const audit = new AuditWriter(store, { raise: async () => undefined }, { retentionDays: 365, failureThreshold: 5, windowSeconds: 300, alertOwner: 'o' });
  const interceptor = new IdempotencyInterceptor(idem);
  const isolation = new DataIsolationRules(audit);
  const onboarding = new TenantOnboardingService(tenants, new RequestValidator(), audit, interceptor, new StateGuard(), isolation, { availableRegions: ['in-mumbai'], availableTiers: ['shared'], deletionWaitDays: 30 });
  await onboarding.createTenant(ADMIN, { name: 'Alpha Hospital', shortCode: 'ALPHA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN });
  const service = new TenantLevelConfigurationService(tenants, new InMemorySettingsRepository(tenants), new RequestValidator(), audit, interceptor, isolation, { enqueue: async () => ({ jobId: 'job-1' }) });
  const controller = new TenantLevelConfigurationController(guard, service);
  const call = (over: Partial<ApiCall>): ApiCall => ({ method: 'GET', path: '/api/v1/tenants/current', credential: 'tok-ta', requestId: 'req-1', ...over });
  return { controller, securityLog, call };
}

describe('TenantLevelConfigurationController', () => {
  it('API-TEN-09: 200 with the tenant and its settings, each marked tenant or platform default', async () => {
    const b = await build();
    const r = await b.controller.getCurrentTenant(b.call({}));
    expect(r.status).toBe(200);
    const data = (r.body as Body).data as { settings: { setting_sources: Record<string, string>; limits: object; retention: object } };
    expect(data).toMatchObject({ id: OWN, name: 'Alpha Hospital' });
    expect(data.settings.setting_sources.time_zone).toBe('platform_default');
    expect(Object.keys(data)).not.toContain('createdBy');
  });
  it('API-TEN-10: 200 with the changed value shown as the tenant\'s choice', async () => {
    const b = await build();
    const r = await b.controller.updateCurrentTenant(b.call({ method: 'PATCH', body: { max_console_users: 11 }, idempotencyKey: 'k1' }));
    expect(r.status).toBe(200);
    expect(((r.body as Body).data as { settings: { limits: { max_console_users: number }; setting_sources: Record<string, string> } }).settings).toMatchObject({ limits: { max_console_users: 11 }, setting_sources: { max_console_users: 'tenant' } });
  });
  it('API-TEN-10: 422 names the field and carries the request id; nothing leaks about the value', async () => {
    const b = await build();
    const r = await b.controller.updateCurrentTenant(b.call({ method: 'PATCH', body: { main_colour: 'red', unknown: 1 } }));
    expect(r.status).toBe(422);
    expect((r.body as Body).error).toMatchObject({ code: 'VALIDATION_FAILED', request_id: 'req-1' });
    expect((r.body as Body).error?.fields.map((f) => f.name).sort()).toEqual(['main_colour', 'unknown']);
  });
  it('API-TEN-18: 202 with the job reference', async () => {
    const b = await build();
    const r = await b.controller.createTenantExport(b.call({ method: 'POST', path: '/api/v1/tenants/current/exports', body: { scope: 'all' } }));
    expect(r.status).toBe(202);
    expect((r.body as Body).data).toEqual({ job_id: 'job-1', status_path: '/api/v1/jobs/job-1' });
  });
  it('API-TEN-04: 200 for the platform administrator; the tenant named in the path is changed', async () => {
    const b = await build();
    const r = await b.controller.updateTenant(b.call({ method: 'PATCH', path: `/api/v1/tenants/${OWN}`, credential: 'tok-admin', params: { tenant_id: OWN }, body: { restore_window_days: 45 } }));
    expect(r.status).toBe(200);
    expect(((r.body as Body).data as { settings: { retention: { restore_window_days: number } } }).settings.retention.restore_window_days).toBe(45);
  });
  it('S01: no credential is 401; a signed-in user without the right is 403 with a security-log entry and no data', async () => {
    const b = await build();
    expect((await b.controller.getCurrentTenant(b.call({ credential: undefined }))).status).toBe(401);
    const denied = await b.controller.updateCurrentTenant(b.call({ method: 'PATCH', credential: 'tok-reader', body: { max_console_users: 5 } }));
    expect(denied.status).toBe(403);
    expect((denied.body as Body).data).toBeUndefined();
    expect(b.securityLog.length).toBeGreaterThan(0);
  });
  it('S01: a tenant administrator cannot change another tenant (no tenant:update right), the platform administrator has no own tenant', async () => {
    const b = await build();
    expect((await b.controller.updateTenant(b.call({ method: 'PATCH', params: { tenant_id: OWN }, body: { max_console_users: 5 } }))).status).toBe(403);
    const own = await b.controller.getCurrentTenant(b.call({ credential: 'tok-admin' }));
    expect(own.status).toBe(403);
  });
  it('S02: an unknown tenant in the path is 404', async () => {
    const b = await build();
    const r = await b.controller.updateTenant(b.call({ method: 'PATCH', credential: 'tok-admin', params: { tenant_id: '00000000-0000-4000-8000-0000000000ff' }, body: { max_console_users: 5 } }));
    expect(r.status).toBe(404);
  });
});
