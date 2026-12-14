/**
 * @file    bring-your-own-keys-models.controller.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the tenant keys controller. In plain words: these tests prove the status codes, the standard error shape and that the right to call is checked first.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-009-S01, J01
 * @story    US-TEN01-009
 * @ac       AC-TEN-15, AC-TEN-16, AC-SEC-TEN-01
 * @contract API-TEN-13
 * @subtask  ST-TEN01-009-BE-01
 */

import { AuditWriter } from '@pdf/audit-analytics';
import type { AuditRecord, AuditStore } from '@pdf/audit-analytics';
import { RequestValidator, StateGuard } from '@pdf/security';
import { BringYourOwnKeysModelsService, DataIsolationRules, TenantOnboardingService } from '@pdf/tenancy';
import { InMemoryKeyService, InMemoryKeysRepository } from '../../../../../libs/tenancy/src/testing/in-memory-keys-repository';
import { InMemoryTenantRepository } from '../../../../../libs/tenancy/src/testing/in-memory-tenant-repository';
import { AccessGuard } from '../../guards/access.guard';
import type { RightsLookup, Session, SessionVerifierPort } from '../../guards/access.guard';
import type { ApiCall } from '../../http/api-failure';
import { IdempotencyInterceptor } from '../../interceptors/idempotency.interceptor';
import type { IdempotencyRecord, IdempotencyStore } from '../../interceptors/idempotency.interceptor';
import { BringYourOwnKeysModelsController } from './bring-your-own-keys-models.controller';

const PLAN = '11111111-1111-4111-8111-111111111111';
const ADMIN: Session = { userId: 'u-admin', tenantId: 'platform', sessionId: 's1', role: 'A3' };
const T1 = '00000000-0000-4000-8000-000000000001';
const TA: Session = { userId: 'u-ta', tenantId: T1, sessionId: 's2', role: 'A4' };
type Body = { data?: Record<string, unknown>; error?: { code: string; request_id: string; fields: { name: string }[] } };

async function build() {
  const sessions: Record<string, Session> = { 'tok-admin': ADMIN, 'tok-ta': TA };
  const rights: Record<string, string[]> = { 'u-admin': ['tenant:keys'], 'u-ta': ['tenant:read'] };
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
  const settings = { availableRegions: ['in-mumbai'], availableTiers: ['shared' as const, 'dedicated_db' as const], deletionWaitDays: 30 };
  await new TenantOnboardingService(tenants, new RequestValidator(), audit, interceptor, new StateGuard(), new DataIsolationRules(audit), settings)
    .createTenant(ADMIN, { name: 'Alpha Hospital', shortCode: 'ALPHA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN });
  const controller = new BringYourOwnKeysModelsController(guard, new BringYourOwnKeysModelsService(tenants, new InMemoryKeysRepository(tenants), new InMemoryKeyService(), new RequestValidator(), audit, interceptor));
  const call = (over: Partial<ApiCall>): ApiCall => ({ method: 'PUT', path: `/api/v1/tenants/${T1}/encryption-keys`, credential: 'tok-admin', params: { tenant_id: T1 }, requestId: 'req-1', ...over });
  return { controller, call, tenants };
}

const KEY = Buffer.alloc(32, 4).toString('base64');
describe('BringYourOwnKeysModelsController', () => {
  it('API-TEN-13: 200 with a masked reference and never the key', async () => {
    const b = await build();
    const r = await b.controller.setTenantKeys(b.call({ body: { purpose: 'data', action: 'set', key: KEY } }));
    expect(r.status).toBe(200);
    expect((r.body as Body).data).toMatchObject({ purpose: 'data', origin: 'customer', status: 'set' });
    expect(JSON.stringify(r.body)).not.toContain(KEY);
    const w = await b.controller.setTenantKeys(b.call({ body: { purpose: 'data', action: 'withdraw' } }));
    expect((w.body as Body).data).toMatchObject({ status: 'withdrawn' });
  });
  it('422 names the field without the key; withdrawing nothing gives 404', async () => {
    const b = await build();
    const bad = await b.controller.setTenantKeys(b.call({ body: { purpose: 'data', action: 'set', key: 'SECRETSECRETSECRETSECRET' } }));
    expect(bad.status).toBe(422);
    expect((bad.body as Body).error?.fields.map((f) => f.name)).toEqual(['key']);
    expect(JSON.stringify(bad.body)).not.toContain('SECRETSECRET');
    expect((await b.controller.setTenantKeys(b.call({ body: { purpose: 'data', action: 'withdraw' } }))).status).toBe(404);
  });
  it('S01: no credential is 401; a tenant administrator without the right is 403', async () => {
    const b = await build();
    expect((await b.controller.setTenantKeys(b.call({ credential: undefined, body: {} }))).status).toBe(401);
    expect((await b.controller.setTenantKeys(b.call({ credential: 'tok-ta', body: { purpose: 'data', action: 'set', key: KEY } }))).status).toBe(403);
  });
});
