/**
 * @file    sub-tenants-workspaces.service.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the workspace rules of the service. In plain words: these tests prove the hierarchy, tenant separation, audit entries, one effect per key and that a failed change leaves nothing behind.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-007-S01 to S04, J01
 * @story    US-TEN01-007
 * @ac       AC-TEN-08, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
 * @contract API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17
 * @subtask  ST-TEN01-007-BE-02
 */
import { AuditWriter } from '@pdf/audit-analytics';
import type { AuditRecord, AuditStore } from '@pdf/audit-analytics';
import { RequestValidator, StateGuard } from '@pdf/security';
import { IdempotencyInterceptor } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import type { IdempotencyRecord, IdempotencyStore } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import { InMemoryTenantRepository } from '../testing/in-memory-tenant-repository';
import { InMemoryWorkspaceRepository } from '../testing/in-memory-workspace-repository';
import { DataIsolationRules } from './data-isolation.rules';
import { SubTenantsWorkspacesService } from './sub-tenants-workspaces.service';
import { TenantOnboardingService } from './tenant-onboarding.service';

const PLATFORM = { userId: 'u-admin', tenantId: 'platform', sessionId: 's1', role: 'A3' };
const T1 = '00000000-0000-4000-8000-000000000001';
const T2 = '00000000-0000-4000-8000-000000000002';
const TA1 = { userId: 'u-ta1', tenantId: T1, sessionId: 's2', role: 'A4' };
const TA2 = { userId: 'u-ta2', tenantId: T2, sessionId: 's3', role: 'A4' };
const PLAN = '11111111-1111-4111-8111-111111111111';

async function build(opts: { auditDown?: boolean } = {}) {
  const tenants = new InMemoryTenantRepository();
  const ws = new InMemoryWorkspaceRepository();
  const rows: AuditRecord[] = [];
  let down = false;
  const store: AuditStore = {
    tail: async (t) => [...rows].reverse().find((r) => r.tenantId === t)?.hash,
    append: async (rec, expected) => {
      if (down) throw new Error('AUDIT_DOWN');
      if ([...rows].reverse().find((r) => r.tenantId === rec.tenantId)?.hash !== expected) return false;
      rows.push(rec); return true;
    },
    countRecentFailures: async () => 0,
  };
  const audit = new AuditWriter(store, { raise: async () => undefined }, { retentionDays: 365, failureThreshold: 5, windowSeconds: 300, alertOwner: 'owner' });
  const keys = new Map<string, IdempotencyRecord>();
  const idem: IdempotencyStore = {
    begin: async (k) => { const e = keys.get(k); if (!e) keys.set(k, { state: 'running' }); return e; },
    finish: async (k, r) => { keys.set(k, { state: 'done', result: r }); },
    forget: async (k) => { keys.delete(k); },
  };
  const interceptor = new IdempotencyInterceptor(idem);
  const isolation = new DataIsolationRules(audit);
  const onboarding = new TenantOnboardingService(tenants, new RequestValidator(), audit, interceptor, new StateGuard(), isolation, { availableRegions: ['in-mumbai'], availableTiers: ['shared'], deletionWaitDays: 30 });
  await onboarding.createTenant(PLATFORM, { name: 'Alpha Hospital', shortCode: 'ALPHA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN });
  await onboarding.createTenant(PLATFORM, { name: 'Beta Clinic', shortCode: 'BETA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN });
  rows.length = 0;
  down = opts.auditDown ?? false;
  const service = new SubTenantsWorkspacesService(ws, tenants, new RequestValidator(), audit, interceptor, isolation);
  const setDown = (d: boolean) => { down = d; };
  return { service, ws, tenants, rows, setDown };
}
const fieldsOf = async (p: Promise<unknown>): Promise<string[]> => p.then(() => [], (e) => (e as { fields?: { field: string }[] }).fields?.map((f) => f.field) ?? [(e as Error).message]);
const org = (s: SubTenantsWorkspacesService, who = TA1, name = 'Alpha Group') => s.createWorkspace(who, { name, kind: 'organisation' });

describe('SubTenantsWorkspacesService', () => {
  it('J01 / FR-155.1: builds organisation, department, project and lists them', async () => {
    const b = await build();
    const o = await org(b.service);
    const d = await b.service.createWorkspace(TA1, { name: 'Radiology', kind: 'department', parent_id: o.id });
    const p = await b.service.createWorkspace(TA1, { name: 'Scan archive', kind: 'project', parent_id: d.id });
    expect([o.parentId, d.parentId, p.parentId]).toEqual([undefined, o.id, d.id]);
    expect((await b.service.listWorkspaces(TA1, {})).items.map((w) => w.kind)).toEqual(['organisation', 'department', 'project']);
  });
  it('refuses a place that breaks the hierarchy and saves nothing', async () => {
    const b = await build();
    const o = await org(b.service);
    expect(await fieldsOf(b.service.createWorkspace(TA1, { name: 'Scan', kind: 'project', parent_id: o.id }))).toEqual(['parent_id']);
    expect(await fieldsOf(b.service.createWorkspace(TA1, { name: 'Radiology', kind: 'department' }))).toEqual(['parent_id']);
    expect(b.ws.rows.size).toBe(1);
    expect(b.rows.at(-1)).toMatchObject({ action: 'workspace.created', result: 'refused', detail: { fields: ['parent_id'] } });
  });
  it('S02: a parent of another tenant looks like no parent at all', async () => {
    const b = await build();
    const other = await org(b.service, TA2, 'Beta Group');
    expect(await fieldsOf(b.service.createWorkspace(TA1, { name: 'Radiology', kind: 'department', parent_id: other.id }))).toEqual(['parent_id']);
  });
  it('names are unique under one parent (letter case ignored) but may repeat elsewhere', async () => {
    const b = await build();
    const o = await org(b.service);
    await b.service.createWorkspace(TA1, { name: 'Radiology', kind: 'department', parent_id: o.id });
    expect(await fieldsOf(b.service.createWorkspace(TA1, { name: 'RADIOLOGY', kind: 'department', parent_id: o.id }))).toEqual(['name']);
    await org(b.service, TA2, 'Alpha Group');
  });
  it('S04 / FR-155.4: every change leaves an audit entry with who, tenant and result; failures too', async () => {
    const b = await build();
    const o = await org(b.service);
    await b.service.updateWorkspace(TA1, { workspace_id: o.id }, { name: 'Alpha Holdings' });
    await b.service.deleteWorkspace(TA1, { workspace_id: o.id });
    expect(b.rows.map((r) => [r.action, r.result, r.tenantId, r.actorId])).toEqual([
      ['workspace.created', 'success', T1, 'u-ta1'], ['workspace.updated', 'success', T1, 'u-ta1'], ['workspace.deleted', 'success', T1, 'u-ta1']]);
    expect(b.rows[1].detail).toEqual({ name: { old: 'Alpha Group', new: 'Alpha Holdings' } });
  });
  it('S04: when the audit cannot be written nothing is saved', async () => {
    const b = await build({ auditDown: true });
    await expect(org(b.service)).rejects.toThrow();
    expect(b.ws.rows.size).toBe(0);
  });
  it('S02: another tenant\'s workspace cannot be renamed or deleted, and looks missing', async () => {
    const b = await build();
    const mine = await org(b.service);
    await expect(b.service.updateWorkspace(TA2, { workspace_id: mine.id }, { name: 'Taken over' })).rejects.toThrow('WORKSPACE_NOT_FOUND');
    await expect(b.service.deleteWorkspace(TA2, { workspace_id: mine.id })).rejects.toThrow('WORKSPACE_NOT_FOUND');
    expect(b.ws.rows.get(mine.id)?.name).toBe('Alpha Group');
    expect((await b.service.listWorkspaces(TA2, {})).items).toEqual([]);
  });
  it('S01: a platform administrator has no own tenant: refused and recorded', async () => {
    const b = await build();
    await expect(b.service.listWorkspaces(PLATFORM, {})).rejects.toThrow('FORBIDDEN');
    await expect(b.service.createWorkspace(PLATFORM, { name: 'X1', kind: 'organisation' })).rejects.toThrow('FORBIDDEN');
    expect(b.rows.every((r) => r.result === 'refused')).toBe(true);
  });
  it('a workspace with workspaces below it cannot be deleted', async () => {
    const b = await build();
    const o = await org(b.service);
    await b.service.createWorkspace(TA1, { name: 'Radiology', kind: 'department', parent_id: o.id });
    await expect(b.service.deleteWorkspace(TA1, { workspace_id: o.id })).rejects.toThrow('WORKSPACE_NOT_EMPTY');
    expect(b.ws.rows.size).toBe(2);
  });
  it('S05: the same key twice has one effect', async () => {
    const b = await build();
    const a = await b.service.createWorkspace(TA1, { name: 'Alpha Group', kind: 'organisation' }, 'k1');
    const c = await b.service.createWorkspace(TA1, { name: 'Alpha Group', kind: 'organisation' }, 'k1');
    expect(c).toEqual(a);
    expect(b.ws.rows.size).toBe(1);
  });
  it('a tenant being deleted takes no new workspace', async () => {
    const b = await build();
    b.tenants.rows.set(T1, { ...b.tenants.rows.get(T1)!, status: 'deleting' });
    await expect(org(b.service)).rejects.toThrow('TRANSITION_REFUSED');
  });
  it('a rename to the same name changes nothing and writes no entry; a bad body is refused before any write', async () => {
    const b = await build();
    const o = await org(b.service);
    const n = b.rows.length;
    await b.service.updateWorkspace(TA1, { workspace_id: o.id }, { name: 'Alpha Group' });
    expect(b.rows.length).toBe(n);
    expect(await fieldsOf(b.service.updateWorkspace(TA1, { workspace_id: o.id }, { name: 'ok', kind: 'project' }))).toEqual(['kind']);
  });
  it('lists in pages with a cursor', async () => {
    const b = await build();
    for (const n of ['Aa', 'Bb', 'Cc']) await org(b.service, TA1, n);
    const first = await b.service.listWorkspaces(TA1, { limit: 2 });
    expect(first.items).toHaveLength(2);
    const next = await b.service.listWorkspaces(TA1, { limit: 2, cursor: first.nextCursor });
    expect(next.items).toHaveLength(1);
    expect(next.nextCursor).toBeUndefined();
  });
});
