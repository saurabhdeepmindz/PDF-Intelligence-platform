/**
 * @file    tenant-onboarding.controller.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the tenant routes. In plain words: these tests prove a caller without the right is refused and logged, one tenant
 * cannot reach another's record by changing the identifier, and every answer follows the contract's status codes and error body.
 *
 * @tc       TC-TEN01-004-S01, TC-TEN01-004-S02 (the status codes also stand in for the contract tests C01 to C08 until the API runs)
 * @story    US-TEN01-004
 * @ac       AC-SEC-PADM-04-01, AC-SEC-PADM-04-02, AC-TEN-01, AC-TEN-02
 * @contract API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-05, API-TEN-06, API-TEN-07, API-TEN-08
 * @subtask  ST-TEN01-004-BE-01
 */
import { RequestValidator, StateGuard } from '@pdf/security';
import { AuditWriter } from '@pdf/audit-analytics';
import type { AuditRecord, AuditStore } from '@pdf/audit-analytics';
import { InMemoryTenantRepository } from '../../../../../libs/tenancy/src/testing/in-memory-tenant-repository';
import { DataIsolationRules, TenantOnboardingService } from '@pdf/tenancy';
import { AccessGuard } from '../../guards/access.guard';
import type { RightsLookup, SecurityLogEvent, Session, SessionVerifierPort } from '../../guards/access.guard';
import { IdempotencyInterceptor } from '../../interceptors/idempotency.interceptor';
import type { IdempotencyRecord, IdempotencyStore } from '../../interceptors/idempotency.interceptor';
import { TenantOnboardingController } from './tenant-onboarding.controller';
import type { ApiCall } from './tenant-onboarding.controller';

const PLAN = '11111111-1111-4111-8111-111111111111';
const ADMIN: Session = { userId: 'u-admin', tenantId: 'platform', sessionId: 's1', role: 'A3' };
const OWN = '00000000-0000-4000-8000-000000000001';
const TA: Session = { userId: 'u-ta', tenantId: OWN, sessionId: 's2', role: 'A4' };
const ALL = ['tenant:create', 'tenant:read', 'tenant:suspend', 'tenant:reactivate', 'tenant:delete'];
const create = { name: 'Alpha Hospital', shortCode: 'ALPHA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN };

function build() {
  const sessions: Record<string, Session> = { 'tok-admin': ADMIN, 'tok-ta': TA, 'tok-nobody': { ...ADMIN, userId: 'u-none' } };
  const rights: Record<string, string[]> = { 'u-admin': ALL, 'u-ta': ['tenant:read'], 'u-none': [] };
  const verifier: SessionVerifierPort = { verify: async (c) => (c && sessions[c] ? { ok: true, session: sessions[c] } : { ok: false, reason: 'NO_SESSION' }) };
  const lookup: RightsLookup = { rightsOf: async (u) => rights[u] ?? [] };
  const securityLog: SecurityLogEvent[] = [];
  const guard = new AccessGuard(verifier, lookup, { record: async (e) => { securityLog.push(e); } }, []);
  const repo = new InMemoryTenantRepository();
  const auditRows: AuditRecord[] = [];
  const store: AuditStore = {
    tail: async (t) => [...auditRows].reverse().find((r) => r.tenantId === t)?.hash,
    append: async (r, exp) => { if ([...auditRows].reverse().find((x) => x.tenantId === r.tenantId)?.hash !== exp) return false; auditRows.push(r); return true; },
    countRecentFailures: async () => 0,
  };
  const keys = new Map<string, IdempotencyRecord>();
  const idem: IdempotencyStore = { begin: async (k) => { const e = keys.get(k); if (!e) keys.set(k, { state: 'running' }); return e; }, finish: async (k, r) => { keys.set(k, { state: 'done', result: r }); }, forget: async (k) => { keys.delete(k); } };
  const audit = new AuditWriter(store, { raise: async () => undefined }, { retentionDays: 365, failureThreshold: 5, windowSeconds: 300, alertOwner: 'o' });
  const service = new TenantOnboardingService(repo, new RequestValidator(), audit,
    new IdempotencyInterceptor(idem), new StateGuard(), new DataIsolationRules(audit), { availableRegions: ['in-mumbai'], availableTiers: ['shared'], deletionWaitDays: 30 });
  const controller = new TenantOnboardingController(guard, service);
  const call = (over: Partial<ApiCall>): ApiCall => ({ method: 'GET', path: '/api/v1/tenants', credential: 'tok-admin', requestId: 'req-1', ...over });
  return { controller, repo, securityLog, auditRows, call };
}
type Body = { data?: Record<string, unknown>; meta?: { next_cursor?: string }; error?: { code: string; message: string; request_id: string; fields: { name: string; message: string }[] } };

describe('TenantOnboardingController', () => {
  describe('successes follow the contract', () => {
    it('API-TEN-01 create: 201 with the new tenant in the envelope', async () => {
      const b = build();
      const r = await b.controller.create(b.call({ method: 'POST', body: create, idempotencyKey: 'k1' }));
      expect(r.status).toBe(201);
      expect((r.body as Body).data).toMatchObject({ name: 'Alpha Hospital', status: 'onboarding', short_code: 'ALPHA' });
      expect(Object.keys((r.body as Body).data as object)).not.toContain('createdBy');
    });
    it('API-TEN-02 list: 200, a page and the cursor of the next one; limit arrives as text and is read as a number', async () => {
      const b = build();
      for (const n of ['A1', 'A2', 'A3']) await b.controller.create(b.call({ method: 'POST', body: { ...create, name: `T ${n}`, shortCode: n } }));
      const r = await b.controller.list(b.call({ query: { limit: '2' } }));
      expect(r.status).toBe(200);
      expect(((r.body as Body).data as unknown as unknown[]).length).toBe(2);
      expect((r.body as Body).meta?.next_cursor).toBeTruthy();
    });
    it('API-TEN-03 get, API-TEN-05 suspend, API-TEN-06 reactivate: 200', async () => {
      const b = build();
      const id = ((await b.controller.create(b.call({ method: 'POST', body: create }))).body as Body).data?.id as string;
      expect((await b.controller.get(b.call({ params: { tenant_id: id } }))).status).toBe(200);
      const s = await b.controller.suspend(b.call({ method: 'POST', params: { tenant_id: id }, body: {} }));
      expect(((s.body as Body).data as Record<string, unknown>).status).toBe('suspended');
      const r = await b.controller.reactivate(b.call({ method: 'POST', params: { tenant_id: id }, body: {} }));
      expect(((r.body as Body).data as Record<string, unknown>).status).toBe('onboarding');
    });
    it('API-TEN-07 delete: 202 with the job reference; API-TEN-08 cancel: 200', async () => {
      const b = build();
      const id = ((await b.controller.create(b.call({ method: 'POST', body: create }))).body as Body).data?.id as string;
      const d = await b.controller.requestDeletion(b.call({ method: 'DELETE', params: { tenant_id: id }, body: {} }));
      expect(d.status).toBe(202);
      expect((d.body as Body).data).toMatchObject({ job_id: `tenant-removal:${id}`, status_path: `/api/v1/tenants/${id}` });
      expect((await b.controller.cancelDeletion(b.call({ method: 'POST', params: { tenant_id: id }, body: {} }))).status).toBe(200);
    });
  });

  describe('S01: refused callers (AC-SEC-PADM-04-01)', () => {
    it('no sign-in gives 401 with the standard error body', async () => {
      const b = build();
      const r = await b.controller.create(b.call({ method: 'POST', credential: undefined, body: create }));
      expect(r.status).toBe(401);
      expect((r.body as Body).error).toMatchObject({ code: 'UNAUTHENTICATED', request_id: 'req-1' });
      expect(b.repo.rows.size).toBe(0);
    });
    it('a tenant administrator calling create, suspend or delete gets 403, a security-log entry, and nothing changes', async () => {
      const b = build();
      const id = ((await b.controller.create(b.call({ method: 'POST', body: create }))).body as Body).data?.id as string;
      for (const [fn, extra] of [['create', { body: create }], ['suspend', { params: { tenant_id: id }, body: {} }], ['requestDeletion', { params: { tenant_id: id }, body: {} }]] as const) {
        const r = await (b.controller as unknown as Record<string, (c: ApiCall) => Promise<{ status: number; body: unknown }>>)[fn](b.call({ method: 'POST', credential: 'tok-ta', ...extra }));
        expect(r.status).toBe(403);
        expect((r.body as Body).error?.code).toBe('PERMISSION_DENIED');
      }
      expect(b.securityLog.filter((e) => e.reason === 'PERMISSION_DENIED')).toHaveLength(3);
      expect(b.repo.rows.get(id)?.status).toBe('onboarding');
    });
    it('a caller with no rights at all gets 403 on a read', async () => {
      const b = build();
      expect((await b.controller.list(b.call({ credential: 'tok-nobody' }))).status).toBe(403);
    });
  });

  describe('S02: one tenant cannot reach another (AC-SEC-PADM-04-02)', () => {
    it('a tenant administrator reads their own tenant but is refused another by changing the identifier in the address', async () => {
      const b = build();
      const own = await b.repo.inTransaction((tx) => b.repo.save(tx, { name: 'Mine', shortCode: 'MINE', status: 'active', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN, actorId: 'x' }));
      const other = await b.repo.inTransaction((tx) => b.repo.save(tx, { name: 'Theirs', shortCode: 'THEIRS', status: 'active', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN, actorId: 'x' }));
      TA.tenantId = own.id; // this administrator belongs to the first tenant
      try {
        expect((await b.controller.get(b.call({ credential: 'tok-ta', params: { tenant_id: own.id } }))).status).toBe(200);
        const r = await b.controller.get(b.call({ credential: 'tok-ta', params: { tenant_id: other.id } }));
        expect(r.status).toBe(403);
        expect((r.body as Body).error?.code).toBe('OUT_OF_SCOPE');
        expect(b.securityLog.at(-1)).toMatchObject({ reason: 'OUT_OF_SCOPE', userId: 'u-ta' });
        const list = await b.controller.list(b.call({ credential: 'tok-ta' }));
        expect(((list.body as Body).data as unknown as { id: string }[]).map((t) => t.id)).toEqual([own.id]);
      } finally { TA.tenantId = OWN; }
    });
  });

  describe('errors follow the contract body', () => {
    it('422 names each wrong field and saves nothing; the message holds no hostile text back', async () => {
      const b = build();
      const r = await b.controller.create(b.call({ method: 'POST', body: { ...create, name: "x'; DROP TABLE tenants;--", extra: 1 } }));
      expect(r.status).toBe(422);
      const e = (r.body as Body).error!;
      expect(e.code).toBe('VALIDATION_FAILED');
      expect(e.fields.map((f) => f.name).sort()).toEqual(['extra', 'name']);
      expect(JSON.stringify(e)).not.toContain('DROP TABLE');
      expect(b.repo.rows.size).toBe(0);
    });
    it('422 for a name already used', async () => {
      const b = build();
      await b.controller.create(b.call({ method: 'POST', body: create }));
      const r = await b.controller.create(b.call({ method: 'POST', body: { ...create, shortCode: 'OTHER' } }));
      expect(r.status).toBe(422);
      expect((r.body as Body).error?.fields).toEqual([{ name: 'name', message: 'already used' }]);
    });
    it('404 for an unknown tenant and 422 for a bad identifier or a bad cursor', async () => {
      const b = build();
      expect((await b.controller.get(b.call({ params: { tenant_id: '99999999-9999-4999-8999-999999999999' } }))).status).toBe(404);
      expect((await b.controller.get(b.call({ params: { tenant_id: '1 OR 1=1' } }))).status).toBe(422);
      expect((await b.controller.list(b.call({ query: { limit: 'ten' } }))).status).toBe(422);
    });
    it('422 STATE_NOT_ALLOWED for a step the life cycle does not allow', async () => {
      const b = build();
      const id = ((await b.controller.create(b.call({ method: 'POST', body: create }))).body as Body).data?.id as string;
      const r = await b.controller.reactivate(b.call({ method: 'POST', params: { tenant_id: id }, body: {} }));
      expect(r.status).toBe(422);
      expect((r.body as Body).error?.code).toBe('STATE_NOT_ALLOWED');
    });
    it('an internal failure gives 500 with no detail (no address, port or password leaves the server)', async () => {
      const b = build();
      const boom = jest.spyOn(b.repo, 'inTransaction').mockRejectedValue(new Error('connection to 10.0.0.5:5432 refused password=abc'));
      const r = await b.controller.create(b.call({ method: 'POST', body: create }));
      boom.mockRestore();
      expect(r.status).toBe(500);
      expect(JSON.stringify(r.body)).not.toMatch(/10\.0\.0\.5|password|5432/);
      expect((r.body as Body).error).toMatchObject({ code: 'INTERNAL', request_id: 'req-1' });
    });
  });
});
