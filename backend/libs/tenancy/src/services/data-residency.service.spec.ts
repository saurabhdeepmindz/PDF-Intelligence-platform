/**
 * @file    data-residency.service.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the data region rules. In plain words: these tests prove who may set a region, that only an available region is accepted, that a tenant in use keeps its region, and that every change is audited.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-010-S01, S03, S04, S05, J01
 * @story    US-TEN01-010
 * @ac       AC-TEN-17, AC-TEN-18, AC-TEN-19, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
 * @contract API-TEN-11
 * @subtask  ST-TEN01-010-BE-02
 */

import { AuditWriter } from '@pdf/audit-analytics';
import type { AuditRecord, AuditStore } from '@pdf/audit-analytics';
import { RequestValidator, StateGuard } from '@pdf/security';
import { IdempotencyInterceptor } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import type { IdempotencyRecord, IdempotencyStore } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import { InMemoryTenantRepository } from '../testing/in-memory-tenant-repository';
import { DataIsolationRules } from './data-isolation.rules';
import { DataResidencyService } from './data-residency.service';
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
  const settings = { availableRegions: ['in-mumbai', 'in-hyderabad', 'on-premise'], availableTiers: ['shared' as const], deletionWaitDays: 30 };
  const onboarding = new TenantOnboardingService(tenants, new RequestValidator(), audit, interceptor, new StateGuard(), new DataIsolationRules(audit), settings);
  await onboarding.createTenant(PLATFORM, { name: 'Alpha Hospital', shortCode: 'ALPHA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN });
  rows.length = 0;
  down = opts.auditDown ?? false;
  const service = new DataResidencyService(tenants, new RequestValidator(), audit, interceptor, settings);
  return { service, tenants, onboarding, rows };
}

const fieldsOf = async (p: Promise<unknown>): Promise<string[]> => p.then(() => [], (e) => (e as { fields?: { field: string }[] }).fields?.map((f) => f.field) ?? [(e as Error).message]);
const path = { tenant_id: T1 };

describe('DataResidencyService', () => {
  it('J01 / FR-158.1: a tenant being set up can be given another available region; the audit entry holds the old and new region', async () => {
    const b = await build();
    const r = await b.service.setTenantRegion(PLATFORM, path, { region: 'in-hyderabad' });
    expect(r.region).toBe('in-hyderabad');
    expect(b.rows[0]).toMatchObject({ action: 'tenant.region_set', result: 'success', tenantId: T1, actorId: 'u-admin', detail: { region: { old: 'in-mumbai', new: 'in-hyderabad' } } });
  });
  it('FR-158.1: a tenant can be pinned to its own premises with the value on-premise', async () => {
    const b = await build();
    expect((await b.service.setTenantRegion(PLATFORM, path, { region: 'on-premise' })).region).toBe('on-premise');
  });
  it('the same region again changes nothing and writes no entry', async () => {
    const b = await build();
    await b.service.setTenantRegion(PLATFORM, path, { region: 'in-mumbai' });
    expect(b.rows).toHaveLength(0);
  });
  it('a region this installation does not offer is refused with the field named', async () => {
    const b = await build();
    expect(await fieldsOf(b.service.setTenantRegion(PLATFORM, path, { region: 'eu-frankfurt' }))).toEqual(['region']);
    expect((await b.tenants.find(T1))?.region).toBe('in-mumbai');
    expect(b.rows[0]).toMatchObject({ result: 'refused', detail: { fields: ['region'] } });
  });
  it('FR-158.3: a tenant that is in use keeps its region until the planned move exists', async () => {
    const b = await build();
    await b.onboarding.reactivateTenant(PLATFORM, path, {}).catch(() => undefined);
    b.tenants.rows.set(T1, { ...b.tenants.rows.get(T1)!, status: 'active' });
    await expect(b.service.setTenantRegion(PLATFORM, path, { region: 'in-hyderabad' })).rejects.toThrow('REGION_MOVE_NOT_ALLOWED');
    expect((await b.tenants.find(T1))?.region).toBe('in-mumbai');
    expect(b.rows.at(-1)).toMatchObject({ result: 'refused', detail: { code: 'REGION_MOVE_NOT_ALLOWED' } });
  });
  it('a tenant being deleted takes no region change', async () => {
    const b = await build();
    b.tenants.rows.set(T1, { ...b.tenants.rows.get(T1)!, status: 'deleting' });
    await expect(b.service.setTenantRegion(PLATFORM, path, { region: 'in-hyderabad' })).rejects.toThrow('TRANSITION_REFUSED');
  });
  it('S01: a tenant administrator is refused and the refusal is recorded', async () => {
    const b = await build();
    await expect(b.service.setTenantRegion(TA1, path, { region: 'in-hyderabad' })).rejects.toThrow('FORBIDDEN');
    expect(b.rows[0]).toMatchObject({ result: 'refused', actorId: 'u-ta1' });
    expect((await b.tenants.find(T1))?.region).toBe('in-mumbai');
  });
  it('S03: a bad identifier, a hostile value and an unknown field are refused before any write', async () => {
    const b = await build();
    expect(await fieldsOf(b.service.setTenantRegion(PLATFORM, { tenant_id: 'nope' }, { region: 'in-mumbai' }))).toEqual(['tenant_id']);
    expect(await fieldsOf(b.service.setTenantRegion(PLATFORM, path, { region: "x'; DROP TABLE tenants;--", extra: 1 }))).toEqual(expect.arrayContaining(['region', 'extra']));
    await expect(b.service.setTenantRegion(PLATFORM, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }, { region: 'in-hyderabad' })).rejects.toThrow('NOT_FOUND');
  });
  it('S04: when the audit cannot be written the region does not change', async () => {
    const b = await build({ auditDown: true });
    await expect(b.service.setTenantRegion(PLATFORM, path, { region: 'in-hyderabad' })).rejects.toThrow();
    expect((await b.tenants.find(T1))?.region).toBe('in-mumbai');
  });
  it('S05: the same key twice has one effect and one entry', async () => {
    const b = await build();
    const a = await b.service.setTenantRegion(PLATFORM, path, { region: 'in-hyderabad' }, 'k1');
    const c = await b.service.setTenantRegion(PLATFORM, path, { region: 'in-hyderabad' }, 'k1');
    expect(c).toEqual(a);
    expect(b.rows.filter((r) => r.action === 'tenant.region_set')).toHaveLength(1);
  });
});
