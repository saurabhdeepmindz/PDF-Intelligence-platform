/**
 * @file    isolation-tiers.service.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the isolation tier rules. In plain words: these tests prove who may set a tier, that only an available tier is accepted, that a tenant in use keeps its tier, and that every change is audited.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-008-S01, S03, S04, S05, J01
 * @story    US-TEN01-008
 * @ac       AC-TEN-12, AC-SEC-PADM-06-01, AC-SEC-PADM-06-03, AC-SEC-PADM-06-04, AC-SEC-PADM-06-05
 * @contract API-TEN-12
 * @subtask  ST-TEN01-008-BE-02
 */

import { AuditWriter } from '@pdf/audit-analytics';
import type { AuditRecord, AuditStore } from '@pdf/audit-analytics';
import { RequestValidator, StateGuard } from '@pdf/security';
import { IdempotencyInterceptor } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import type { IdempotencyRecord, IdempotencyStore } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import { InMemoryTenantRepository } from '../testing/in-memory-tenant-repository';
import { DataIsolationRules } from './data-isolation.rules';
import { IsolationTiersService } from './isolation-tiers.service';
import { TenantOnboardingService } from './tenant-onboarding.service';

const PLATFORM = { userId: 'u-admin', tenantId: 'platform', sessionId: 's1', role: 'A3' };
const T1 = '00000000-0000-4000-8000-000000000001';
const TA1 = { userId: 'u-ta1', tenantId: T1, sessionId: 's2', role: 'A4' };
const PLAN = '11111111-1111-4111-8111-111111111111';

async function build(opts: { auditDown?: boolean } = {}) {
  const tenants = new InMemoryTenantRepository();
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
  const settings = { availableRegions: ['in-mumbai'], availableTiers: ['shared', 'dedicated_db'] as ('shared' | 'dedicated_db' | 'dedicated_deployment')[], deletionWaitDays: 30 };
  const onboarding = new TenantOnboardingService(tenants, new RequestValidator(), audit, interceptor, new StateGuard(), new DataIsolationRules(audit), settings);
  await onboarding.createTenant(PLATFORM, { name: 'Alpha Hospital', shortCode: 'ALPHA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN });
  rows.length = 0;
  down = opts.auditDown ?? false;
  const service = new IsolationTiersService(tenants, new RequestValidator(), audit, interceptor, settings);
  return { service, tenants, onboarding, rows };
}

const fieldsOf = async (p: Promise<unknown>): Promise<string[]> => p.then(() => [], (e) => (e as { fields?: { field: string }[] }).fields?.map((f) => f.field) ?? [(e as Error).message]);
const path = { tenant_id: T1 };

describe('IsolationTiersService', () => {
  it('J01 / FR-156.1: a tenant being set up can be given another available tier; the audit entry holds the old and new tier', async () => {
    const b = await build();
    const r = await b.service.setIsolationTier(PLATFORM, path, { isolation_tier: 'dedicated_db' });
    expect(r.isolationTier).toBe('dedicated_db');
    expect(b.rows[0]).toMatchObject({ action: 'tenant.isolation_tier_set', result: 'success', tenantId: T1, actorId: 'u-admin', detail: { isolationTier: { old: 'shared', new: 'dedicated_db' } } });
  });
  it('the same tier again changes nothing and writes no entry', async () => {
    const b = await build();
    await b.service.setIsolationTier(PLATFORM, path, { isolation_tier: 'shared' });
    expect(b.rows).toHaveLength(0);
  });
  it('a tier this installation does not offer is refused with the field named', async () => {
    const b = await build();
    expect(await fieldsOf(b.service.setIsolationTier(PLATFORM, path, { isolation_tier: 'dedicated_deployment' }))).toEqual(['isolation_tier']);
    expect((await b.tenants.find(T1))?.isolationTier).toBe('shared');
    expect(b.rows[0]).toMatchObject({ result: 'refused', detail: { fields: ['isolation_tier'] } });
  });
  it('FR-156.3: a tenant that is in use keeps its tier until the planned move exists', async () => {
    const b = await build();
    await b.onboarding.reactivateTenant(PLATFORM, path, {}).catch(() => undefined);
    b.tenants.rows.set(T1, { ...b.tenants.rows.get(T1)!, status: 'active' });
    await expect(b.service.setIsolationTier(PLATFORM, path, { isolation_tier: 'dedicated_db' })).rejects.toThrow('TIER_MOVE_NOT_ALLOWED');
    expect((await b.tenants.find(T1))?.isolationTier).toBe('shared');
    expect(b.rows.at(-1)).toMatchObject({ result: 'refused', detail: { code: 'TIER_MOVE_NOT_ALLOWED' } });
  });
  it('a tenant being deleted takes no tier change', async () => {
    const b = await build();
    b.tenants.rows.set(T1, { ...b.tenants.rows.get(T1)!, status: 'deleting' });
    await expect(b.service.setIsolationTier(PLATFORM, path, { isolation_tier: 'dedicated_db' })).rejects.toThrow('TRANSITION_REFUSED');
  });
  it('S01: a tenant administrator is refused and the refusal is recorded', async () => {
    const b = await build();
    await expect(b.service.setIsolationTier(TA1, path, { isolation_tier: 'dedicated_db' })).rejects.toThrow('FORBIDDEN');
    expect(b.rows[0]).toMatchObject({ result: 'refused', actorId: 'u-ta1' });
    expect((await b.tenants.find(T1))?.isolationTier).toBe('shared');
  });
  it('S03: a bad identifier, a hostile value and an unknown field are refused before any write', async () => {
    const b = await build();
    expect(await fieldsOf(b.service.setIsolationTier(PLATFORM, { tenant_id: 'nope' }, { isolation_tier: 'shared' }))).toEqual(['tenant_id']);
    expect(await fieldsOf(b.service.setIsolationTier(PLATFORM, path, { isolation_tier: "x'; DROP TABLE tenants;--", extra: 1 }))).toEqual(expect.arrayContaining(['isolation_tier', 'extra']));
    await expect(b.service.setIsolationTier(PLATFORM, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }, { isolation_tier: 'dedicated_db' })).rejects.toThrow('NOT_FOUND');
  });
  it('S04: when the audit cannot be written the tier does not change', async () => {
    const b = await build({ auditDown: true });
    await expect(b.service.setIsolationTier(PLATFORM, path, { isolation_tier: 'dedicated_db' })).rejects.toThrow();
    expect((await b.tenants.find(T1))?.isolationTier).toBe('shared');
  });
  it('S05: the same key twice has one effect and one entry', async () => {
    const b = await build();
    const a = await b.service.setIsolationTier(PLATFORM, path, { isolation_tier: 'dedicated_db' }, 'k1');
    const c = await b.service.setIsolationTier(PLATFORM, path, { isolation_tier: 'dedicated_db' }, 'k1');
    expect(c).toEqual(a);
    expect(b.rows.filter((r) => r.action === 'tenant.isolation_tier_set')).toHaveLength(1);
  });
});
