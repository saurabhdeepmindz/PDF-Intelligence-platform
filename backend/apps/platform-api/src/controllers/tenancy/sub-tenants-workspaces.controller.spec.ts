/**
 * @file    sub-tenants-workspaces.controller.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the workspace controller. In plain words: these tests prove the status codes and the standard error shape of the four
 * contracts, and that the right to call is checked before the rules run.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-007-S01, S02, J01
 * @story    US-TEN01-007
 * @ac       AC-TEN-08, AC-SEC-TEN-01, AC-SEC-TEN-02
 * @contract API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17
 * @subtask  ST-TEN01-007-BE-01
 */
import { AuditWriter } from '@pdf/audit-analytics';
import type { AuditRecord, AuditStore } from '@pdf/audit-analytics';
import { RequestValidator, StateGuard } from '@pdf/security';
import { DataIsolationRules, SubTenantsWorkspacesService, TenantOnboardingService } from '@pdf/tenancy';
import { InMemoryTenantRepository } from '../../../../../libs/tenancy/src/testing/in-memory-tenant-repository';
import { InMemoryWorkspaceRepository } from '../../../../../libs/tenancy/src/testing/in-memory-workspace-repository';
import { AccessGuard } from '../../guards/access.guard';
import type { RightsLookup, SecurityLogEvent, Session, SessionVerifierPort } from '../../guards/access.guard';
import type { ApiCall } from '../../http/api-failure';
import { IdempotencyInterceptor } from '../../interceptors/idempotency.interceptor';
import type { IdempotencyRecord, IdempotencyStore } from '../../interceptors/idempotency.interceptor';
import { SubTenantsWorkspacesController } from './sub-tenants-workspaces.controller';

const PLAN = '11111111-1111-4111-8111-111111111111';
const ADMIN: Session = { userId: 'u-admin', tenantId: 'platform', sessionId: 's1', role: 'A3' };
const T1 = '00000000-0000-4000-8000-000000000001';
const TA: Session = { userId: 'u-ta', tenantId: T1, sessionId: 's2', role: 'A4' };
type Body = { data?: Record<string, unknown> & { id?: string }; meta?: { next_cursor: string | null }; error?: { code: string; request_id: string; fields: { name: string; message: string }[] } };
const WS = ['workspace:read', 'workspace:create', 'workspace:update', 'workspace:delete'];

async function build() {
  const sessions: Record<string, Session> = { 'tok-admin': ADMIN, 'tok-ta': TA, 'tok-reader': { ...TA, userId: 'u-reader' } };
  const rights: Record<string, string[]> = { 'u-admin': WS, 'u-ta': WS, 'u-reader': ['tenant:read'] };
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
  const service = new SubTenantsWorkspacesService(new InMemoryWorkspaceRepository(), tenants, new RequestValidator(), audit, interceptor, isolation);
  const controller = new SubTenantsWorkspacesController(guard, service);
  const call = (over: Partial<ApiCall>): ApiCall => ({ method: 'GET', path: '/api/v1/tenants/current/workspaces', credential: 'tok-ta', requestId: 'req-1', ...over });
  return { controller, securityLog, call };
}

describe('SubTenantsWorkspacesController', () => {
  it('API-TEN-15: 201 with the new workspace; nothing internal in the body', async () => {
    const b = await build();
    const r = await b.controller.createWorkspace(b.call({ method: 'POST', body: { name: 'Alpha Group', kind: 'organisation' } }));
    expect(r.status).toBe(201);
    expect((r.body as Body).data).toMatchObject({ name: 'Alpha Group', kind: 'organisation', parent_id: null });
    expect(Object.keys((r.body as Body).data as object)).not.toContain('createdBy');
  });
  it('API-TEN-14: 200 with a page and the cursor of the next one; limit arrives as text', async () => {
    const b = await build();
    for (const n of ['Aa', 'Bb', 'Cc']) await b.controller.createWorkspace(b.call({ method: 'POST', body: { name: n, kind: 'organisation' } }));
    const r = await b.controller.listWorkspaces(b.call({ query: { limit: '2' } }));
    expect(r.status).toBe(200);
    expect((r.body as unknown as { data: unknown[] }).data).toHaveLength(2);
    expect((r.body as Body).meta?.next_cursor).toBeTruthy();
  });
  it('API-TEN-16 and API-TEN-17: rename 200, delete 204 with no body, then 404', async () => {
    const b = await build();
    const made = (await b.controller.createWorkspace(b.call({ method: 'POST', body: { name: 'Alpha Group', kind: 'organisation' } }))).body as Body;
    const params = { workspace_id: made.data?.id as string };
    const renamed = await b.controller.updateWorkspace(b.call({ method: 'PATCH', params, body: { name: 'Alpha Holdings' } }));
    expect(renamed.status).toBe(200);
    expect((renamed.body as Body).data?.name).toBe('Alpha Holdings');
    const gone = await b.controller.deleteWorkspace(b.call({ method: 'DELETE', params }));
    expect(gone).toEqual({ status: 204, body: undefined });
    expect((await b.controller.deleteWorkspace(b.call({ method: 'DELETE', params }))).status).toBe(404);
  });
  it('422 names the field and carries the request id; deleting a workspace with children is 422 WORKSPACE_NOT_EMPTY', async () => {
    const b = await build();
    const bad = await b.controller.createWorkspace(b.call({ method: 'POST', body: { name: 'x', kind: 'team', extra: 1 } }));
    expect(bad.status).toBe(422);
    expect((bad.body as Body).error).toMatchObject({ code: 'VALIDATION_FAILED', request_id: 'req-1' });
    expect((bad.body as Body).error?.fields.map((f) => f.name).sort()).toEqual(['extra', 'kind', 'name']);
    const o = ((await b.controller.createWorkspace(b.call({ method: 'POST', body: { name: 'Alpha Group', kind: 'organisation' } }))).body as Body).data?.id as string;
    await b.controller.createWorkspace(b.call({ method: 'POST', body: { name: 'Radiology', kind: 'department', parent_id: o } }));
    const del = await b.controller.deleteWorkspace(b.call({ method: 'DELETE', params: { workspace_id: o } }));
    expect(del.status).toBe(422);
    expect((del.body as Body).error?.code).toBe('WORKSPACE_NOT_EMPTY');
  });
  it('S01: no credential is 401; a user without the right is 403 with a security-log entry; a platform administrator has no own tenant', async () => {
    const b = await build();
    expect((await b.controller.listWorkspaces(b.call({ credential: undefined }))).status).toBe(401);
    const denied = await b.controller.createWorkspace(b.call({ method: 'POST', credential: 'tok-reader', body: { name: 'Alpha Group', kind: 'organisation' } }));
    expect(denied.status).toBe(403);
    expect(b.securityLog.length).toBeGreaterThan(0);
    expect((await b.controller.listWorkspaces(b.call({ credential: 'tok-admin' }))).status).toBe(403);
  });
});
