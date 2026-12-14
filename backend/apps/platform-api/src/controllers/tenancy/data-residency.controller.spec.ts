/**
 * @file    data-residency.controller.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the data region controller. In plain words: these tests prove the status codes, the standard error shape and that the right to call is checked first.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-010-S01, J01
 * @story    US-TEN01-010
 * @ac       AC-TEN-17, AC-TEN-18, AC-TEN-19, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
 * @contract API-TEN-11
 * @subtask  ST-TEN01-010-BE-01
 */

import { AuditWriter } from '@pdf/audit-analytics';
import type { AuditRecord, AuditStore } from '@pdf/audit-analytics';
import { RequestValidator, StateGuard } from '@pdf/security';
import { DataIsolationRules, DataResidencyService, TenantOnboardingService } from '@pdf/tenancy';
import { InMemoryTenantRepository } from '../../../../../libs/tenancy/src/testing/in-memory-tenant-repository';
import { AccessGuard } from '../../guards/access.guard';
import type { RightsLookup, Session, SessionVerifierPort } from '../../guards/access.guard';
import type { ApiCall } from '../../http/api-failure';
import { IdempotencyInterceptor } from '../../interceptors/idempotency.interceptor';
import type { IdempotencyRecord, IdempotencyStore } from '../../interceptors/idempotency.interceptor';
import { DataResidencyController } from './data-residency.controller';

const PLAN = '11111111-1111-4111-8111-111111111111';
const ADMIN: Session = { userId: 'u-admin', tenantId: 'platform', sessionId: 's1', role: 'A3' };
const T1 = '00000000-0000-4000-8000-000000000001';
const TA: Session = { userId: 'u-ta', tenantId: T1, sessionId: 's2', role: 'A4' };
type Body = { data?: Record<string, unknown>; error?: { code: string; request_id: string; fields: { name: string }[] } };

async function build() {
  const sessions: Record<string, Session> = { 'tok-admin': ADMIN, 'tok-ta': TA };
  const rights: Record<string, string[]> = { 'u-admin': ['tenant:region'], 'u-ta': ['tenant:read'] };
  const verifier: SessionVerifierPort = { verify: async (c) => (c && sessions[c] ? { ok: true, session: sessions[c] } : { ok: false, reason: 'NO_SESSION' }) };
  const lookup: RightsLookup = { rightsOf: async (u) => rights[u] ?? [] };
  const guard = new AccessGuard(verifier, lookup, { record: async () => undefined }, []);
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
  const settings = { availableRegions: ['in-mumbai', 'in-hyderabad', 'on-premise'], availableTiers: ['shared' as const], deletionWaitDays: 30 };
  await new TenantOnboardingService(tenants, new RequestValidator(), audit, interceptor, new StateGuard(), new DataIsolationRules(audit), settings)
    .createTenant(ADMIN, { name: 'Alpha Hospital', shortCode: 'ALPHA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN });
  const controller = new DataResidencyController(guard, new DataResidencyService(tenants, new RequestValidator(), audit, interceptor, settings));
  const call = (over: Partial<ApiCall>): ApiCall => ({ method: 'PUT', path: `/api/v1/tenants/${T1}/region`, credential: 'tok-admin', params: { tenant_id: T1 }, requestId: 'req-1', ...over });
  return { controller, call, tenants };
}

describe('DataResidencyController', () => {
  it('API-TEN-11: 200 with the tenant, its new region and where its data now sits (AC-TEN-18)', async () => {
    const b = await build();
    const r = await b.controller.setTenantRegion(b.call({ body: { region: 'in-hyderabad' } }));
    expect(r.status).toBe(200);
    expect((r.body as Body).data).toMatchObject({ id: T1, region: 'in-hyderabad' });
    expect((r.body as Body).data?.residency).toMatchObject({ region: 'in-hyderabad', storage: 'in-hyderabad', processing: 'in-hyderabad', ai_services: 'in-hyderabad', on_premise: false });
  });
  it('422 names the field; a tenant in use gives 422 REGION_MOVE_NOT_ALLOWED; an unknown tenant gives 404', async () => {
    const b = await build();
    const bad = await b.controller.setTenantRegion(b.call({ body: { region: 'eu-frankfurt' } }));
    expect(bad.status).toBe(422);
    expect((bad.body as Body).error).toMatchObject({ code: 'VALIDATION_FAILED', request_id: 'req-1' });
    expect((bad.body as Body).error?.fields.map((f) => f.name)).toEqual(['region']);
    b.tenants.rows.set(T1, { ...b.tenants.rows.get(T1)!, status: 'active' });
    expect((await b.controller.setTenantRegion(b.call({ body: { region: 'in-hyderabad' } }))).body).toMatchObject({ error: { code: 'REGION_MOVE_NOT_ALLOWED' } });
    expect((await b.controller.setTenantRegion(b.call({ params: { tenant_id: '00000000-0000-4000-8000-0000000000ff' }, body: { region: 'in-hyderabad' } }))).status).toBe(404);
  });
  it('S01: no credential is 401; a tenant administrator without the right is 403', async () => {
    const b = await build();
    expect((await b.controller.setTenantRegion(b.call({ credential: undefined, body: { region: 'in-mumbai' } }))).status).toBe(401);
    expect((await b.controller.setTenantRegion(b.call({ credential: 'tok-ta', body: { region: 'in-mumbai' } }))).status).toBe(403);
  });
});
