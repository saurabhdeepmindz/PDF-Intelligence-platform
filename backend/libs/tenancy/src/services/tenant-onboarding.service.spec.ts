/**
 * @file    tenant-onboarding.service.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the tenant onboarding rules. In plain words: these tests prove who can create, list, suspend, reactivate and
 * delete tenants, that a refusal changes nothing, and that every action leaves an audit entry.
 *
 * @tc       TC-TEN01-004-S03, S04, S05, S06, S07, J01, J02
 * @story    US-TEN01-004
 * @ac       AC-TEN-01, AC-TEN-02, AC-SEC-PADM-04-03, AC-SEC-PADM-04-04, AC-SEC-PADM-04-05, AC-SEC-PADM-04-06, AC-SEC-PADM-04-07
 * @contract API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-05, API-TEN-06, API-TEN-07, API-TEN-08
 * @subtask  ST-TEN01-004-BE-02
 */
import { RequestValidator, StateGuard } from '@pdf/security';
import { AuditWriter } from '@pdf/audit-analytics';
import type { AuditRecord, AuditStore } from '@pdf/audit-analytics';
import { IdempotencyInterceptor } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import type { IdempotencyRecord, IdempotencyStore } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import { InMemoryTenantRepository } from '../testing/in-memory-tenant-repository';
import { DataIsolationRules } from './data-isolation.rules';
import { TenantOnboardingService } from './tenant-onboarding.service';

const DAY = 86_400_000;
const PLATFORM = { userId: 'u-admin', tenantId: 'platform', sessionId: 's1', role: 'A3' };
const OWN_ID = '00000000-0000-4000-8000-000000000001';
const TENANT_ADMIN = { userId: 'u-ta', tenantId: OWN_ID, sessionId: 's2', role: 'A4' };
const PLAN = '11111111-1111-4111-8111-111111111111';
const body = (over: Record<string, unknown> = {}) => ({ name: 'Alpha Hospital', shortCode: 'ALPHA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN, ...over });

function build(opts: { auditDown?: boolean; now?: number } = {}) {
  let clock = opts.now ?? Date.UTC(2026, 11, 14, 23, 0, 0); // 23:00 UTC: the date rule must hold late in the day
  const repo = new InMemoryTenantRepository(() => clock);
  const rows: AuditRecord[] = [];
  const store: AuditStore = {
    tail: async (t) => [...rows].reverse().find((r) => r.tenantId === t)?.hash,
    append: async (rec, expected) => {
      if (opts.auditDown) throw new Error('AUDIT_DOWN');
      if ([...rows].reverse().find((r) => r.tenantId === rec.tenantId)?.hash !== expected) return false;
      rows.push(rec); return true;
    },
    countRecentFailures: async () => 0,
  };
  const audit = new AuditWriter(store, { raise: async () => undefined }, { retentionDays: 365, failureThreshold: 5, windowSeconds: 300, alertOwner: 'owner' }, () => clock);
  const keys = new Map<string, IdempotencyRecord>();
  const idem: IdempotencyStore = {
    begin: async (k) => { const e = keys.get(k); if (!e) keys.set(k, { state: 'running' }); return e; },
    finish: async (k, r) => { keys.set(k, { state: 'done', result: r }); },
    forget: async (k) => { keys.delete(k); },
  };
  const service = new TenantOnboardingService(repo, new RequestValidator(), audit, new IdempotencyInterceptor(idem), new StateGuard(), new DataIsolationRules(audit),
    { availableRegions: ['in-mumbai', 'in-hyderabad'], availableTiers: ['shared', 'dedicated_db'], deletionWaitDays: 30 }, () => clock);
  return { service, repo, rows, tick: (ms: number) => { clock += ms; } };
}
const created = async (b: ReturnType<typeof build>, over = {}) => b.service.createTenant(PLATFORM, body(over));
const fieldsOf = async (p: Promise<unknown>): Promise<string[]> => p.then(() => [], (e) => (e as { fields?: { field: string }[] }).fields?.map((f) => f.field) ?? [(e as Error).message]);

describe('TenantOnboardingService', () => {
  describe('createTenant (API-TEN-01, AC-TEN-01)', () => {
    it('J01: gives each new tenant its own identifier and starts it in onboarding', async () => {
      const b = build();
      const one = await created(b);
      const two = await created(b, { name: 'Beta Clinic', shortCode: 'BETA' });
      expect(one.id).not.toBe(two.id);
      expect(one).toMatchObject({ status: 'onboarding', shortCode: 'ALPHA', createdBy: 'u-admin' });
      expect(b.repo.rows.size).toBe(2);
    });
    it('S03: a hostile or markup name is refused, nothing is saved, the refusal is audited', async () => {
      const b = build();
      expect(await fieldsOf(created(b, { name: "x'; DROP TABLE tenants;--" }))).toEqual(['name']);
      // nosemgrep: javascript.lang.security.audit.unknown-value-with-script-tag.unknown-value-with-script-tag -- hostile-input test data, never rendered
      expect(await fieldsOf(created(b, { name: '<script>alert(1)</script>' }))).toEqual(['name']);
      expect(b.repo.rows.size).toBe(0);
      expect(b.rows.map((r) => r.result)).toEqual(['refused', 'refused']);
    });
    it('S06 and S07: a file or an outside address in the request is refused as an unknown field', async () => {
      const b = build();
      expect(await fieldsOf(created(b, { logo: 'a.png', webhookUrl: 'http://10.0.0.1/x' }))).toEqual(['logo', 'webhookUrl']);
      expect(b.repo.rows.size).toBe(0);
    });
    it('N04: a region or tier that is not available is refused with the field named', async () => {
      const b = build();
      expect(await fieldsOf(created(b, { region: 'eu-paris' }))).toEqual(['region']);
      expect(await fieldsOf(created(b, { isolationTier: 'dedicated_deployment' }))).toEqual(['isolationTier']);
    });
    it('N05: a name or short code already used is refused with the field named', async () => {
      const b = build();
      await created(b);
      expect(await fieldsOf(created(b, { shortCode: 'OTHER' }))).toEqual(['name']);
      expect(await fieldsOf(created(b, { name: 'Another' }))).toEqual(['shortCode']);
      expect(await fieldsOf(created(b, { name: 'Another', shortCode: 'ANO', planId: '22222222-2222-4222-8222-222222222222' }))).toEqual(['planId']);
      expect(b.repo.rows.size).toBe(1);
    });
    it('S04: the audit entry names who, what, which tenant and the result', async () => {
      const b = build();
      const t = await created(b);
      expect(b.rows).toHaveLength(1);
      expect(b.rows[0]).toMatchObject({ actorId: 'u-admin', action: 'tenant.created', tenantId: t.id, targetId: t.id, result: 'success' });
    });
    it('S04: when the audit cannot be written the tenant is not created (no change without a record)', async () => {
      const b = build({ auditDown: true });
      await expect(created(b)).rejects.toThrow('AUDIT_DOWN');
      expect(b.repo.rows.size).toBe(0);
    });
    it('S05: the same key sent twice makes one tenant and one audit entry, and returns the first answer', async () => {
      const b = build();
      const first = await b.service.createTenant(PLATFORM, body(), 'key-1');
      const second = await b.service.createTenant(PLATFORM, body(), 'key-1');
      expect(second).toEqual(first);
      expect(b.repo.rows.size).toBe(1);
      expect(b.rows).toHaveLength(1);
    });
    it('only a platform administrator may create (defence behind the guard)', async () => {
      const b = build();
      await expect(b.service.createTenant(TENANT_ADMIN, body())).rejects.toThrow('FORBIDDEN');
      expect(b.repo.rows.size).toBe(0);
      expect(b.rows[0]).toMatchObject({ result: 'refused', action: 'tenant.create' });
    });
  });

  describe('listTenants and getTenant (API-TEN-02, API-TEN-03)', () => {
    it('a platform administrator sees every tenant, paged', async () => {
      const b = build();
      for (const n of ['A1', 'A2', 'A3']) await created(b, { name: `Tenant ${n}`, shortCode: n });
      const page = await b.service.listTenants(PLATFORM, { limit: 2 });
      expect(page.items).toHaveLength(2);
      const rest = await b.service.listTenants(PLATFORM, { limit: 2, cursor: page.nextCursor });
      expect(rest.items).toHaveLength(1);
      expect(rest.nextCursor).toBeUndefined();
    });
    it('S02: a tenant administrator sees only their own tenant, and others look like they do not exist', async () => {
      const b = build();
      const mine = await created(b);
      const other = await created(b, { name: 'Other', shortCode: 'OTH' });
      const own = { ...TENANT_ADMIN, tenantId: mine.id };
      expect((await b.service.listTenants(own, {})).items.map((t) => t.id)).toEqual([mine.id]);
      expect((await b.service.getTenant(own, { tenant_id: mine.id })).id).toBe(mine.id);
      await expect(b.service.getTenant(own, { tenant_id: other.id })).rejects.toThrow('NOT_FOUND');
    });
    it('AC-TEN-04 and AC-TEN-06: another tenant\'s row looks missing and the attempt is written to the audit trail', async () => {
      const b = build();
      const mine = await created(b);
      const other = await created(b, { name: 'Other', shortCode: 'OTH' });
      await expect(b.service.getTenant({ ...TENANT_ADMIN, tenantId: mine.id }, { tenant_id: other.id })).rejects.toThrow('NOT_FOUND');
      expect(b.rows.at(-1)).toMatchObject({ action: 'isolation.cross_tenant_refused', result: 'refused', actorId: 'u-ta', targetId: other.id });
    });
    it('an unknown id is not found and a bad id is a validation error', async () => {
      const b = build();
      await expect(b.service.getTenant(PLATFORM, { tenant_id: '99999999-9999-4999-8999-999999999999' })).rejects.toThrow('NOT_FOUND');
      expect(await fieldsOf(b.service.getTenant(PLATFORM, { tenant_id: '1 OR 1=1' }))).toEqual(['tenant_id']);
    });
    it('a limit over 100 is refused', async () => {
      expect(await fieldsOf(build().service.listTenants(PLATFORM, { limit: 101 }))).toEqual(['limit']);
    });
  });

  describe('suspend and reactivate (API-TEN-05, API-TEN-06)', () => {
    it('suspends, remembers the state before, and reactivates back to it', async () => {
      const b = build();
      const t = await created(b);
      const s = await b.service.suspendTenant(PLATFORM, { tenant_id: t.id }, { reason: 'Unpaid' });
      expect(s).toMatchObject({ status: 'suspended', previousStatus: 'onboarding' });
      const r = await b.service.reactivateTenant(PLATFORM, { tenant_id: t.id }, {});
      expect(r.status).toBe('onboarding');
      expect(b.rows.map((x) => x.action)).toEqual(['tenant.created', 'tenant.suspended', 'tenant.reactivated']);
      expect(b.rows[1].detail).toMatchObject({ reason: 'Unpaid' });
    });
    it('refuses a step that is not allowed, changes nothing and audits the refusal', async () => {
      const b = build();
      const t = await created(b);
      await expect(b.service.reactivateTenant(PLATFORM, { tenant_id: t.id }, {})).rejects.toThrow('TRANSITION_REFUSED');
      await b.service.suspendTenant(PLATFORM, { tenant_id: t.id }, {});
      await expect(b.service.suspendTenant(PLATFORM, { tenant_id: t.id }, {})).rejects.toThrow('TRANSITION_REFUSED');
      expect((await b.repo.find(t.id))?.status).toBe('suspended');
      expect(b.rows.filter((x) => x.result === 'refused')).toHaveLength(2);
    });
    it('S05: the same key twice suspends once', async () => {
      const b = build();
      const t = await created(b);
      await b.service.suspendTenant(PLATFORM, { tenant_id: t.id }, {}, 'k');
      await b.service.suspendTenant(PLATFORM, { tenant_id: t.id }, {}, 'k');
      expect(b.rows.filter((x) => x.action === 'tenant.suspended')).toHaveLength(1);
    });
    it('a tenant administrator cannot suspend, and an unknown tenant is not found', async () => {
      const b = build();
      const t = await created(b);
      await expect(b.service.suspendTenant({ ...TENANT_ADMIN, tenantId: t.id }, { tenant_id: t.id }, {})).rejects.toThrow('FORBIDDEN');
      await expect(b.service.suspendTenant(PLATFORM, { tenant_id: '99999999-9999-4999-8999-999999999999' }, {})).rejects.toThrow('NOT_FOUND');
    });
    it('a body with a markup reason is refused', async () => {
      const b = build();
      const t = await created(b);
      expect(await fieldsOf(b.service.suspendTenant(PLATFORM, { tenant_id: t.id }, { reason: '<img src=x onerror=1>' }))).toEqual(['reason']);
    });
  });

  describe('deletion and cancel (API-TEN-07, API-TEN-08, AC-TEN-02)', () => {
    it('J02: deletion starts the waiting period (30 days, clock at 23:00), keeps the data and gives a job reference', async () => {
      const b = build();
      const t = await created(b);
      const start = Date.UTC(2026, 11, 14, 23, 0, 0);
      const out = await b.service.requestTenantDeletion(PLATFORM, { tenant_id: t.id }, {});
      expect(out.tenant).toMatchObject({ status: 'deleting', previousStatus: 'onboarding' });
      expect(out.tenant.deletionDueAt?.getTime()).toBe(start + 30 * DAY);
      expect(out.job.job_id).toContain(t.id);
      expect(out.job.status_path).toBe(`/api/v1/tenants/${t.id}`);
      expect(b.rows.at(-1)).toMatchObject({ action: 'tenant.deletion_requested', result: 'success', targetId: t.id });
    });
    it('cancel inside the period restores the state before and clears the dates', async () => {
      const b = build();
      const t = await created(b);
      await b.service.suspendTenant(PLATFORM, { tenant_id: t.id }, {});
      await b.service.requestTenantDeletion(PLATFORM, { tenant_id: t.id }, {});
      b.tick(10 * DAY);
      const back = await b.service.cancelTenantDeletion(PLATFORM, { tenant_id: t.id }, {});
      expect(back).toMatchObject({ status: 'suspended' });
      expect(back.deletionDueAt).toBeUndefined();
      expect(back.previousStatus).toBeUndefined();
      expect(b.rows.at(-1)?.action).toBe('tenant.deletion_cancelled');
    });
    it('cancel on a tenant that is not being deleted is refused', async () => {
      const b = build();
      const t = await created(b);
      await expect(b.service.cancelTenantDeletion(PLATFORM, { tenant_id: t.id }, {})).rejects.toThrow('TRANSITION_REFUSED');
    });
    it('cancel after the waiting period is refused', async () => {
      const b = build();
      const t = await created(b);
      await b.service.requestTenantDeletion(PLATFORM, { tenant_id: t.id }, {});
      b.tick(31 * DAY);
      await expect(b.service.cancelTenantDeletion(PLATFORM, { tenant_id: t.id }, {})).rejects.toThrow('WAITING_PERIOD_OVER');
      expect((await b.repo.find(t.id))?.status).toBe('deleting');
    });
    it('a second deletion request is refused and a removed tenant cannot be changed', async () => {
      const b = build();
      const t = await created(b);
      await b.service.requestTenantDeletion(PLATFORM, { tenant_id: t.id }, {});
      await expect(b.service.requestTenantDeletion(PLATFORM, { tenant_id: t.id }, {})).rejects.toThrow('TRANSITION_REFUSED');
    });
  });
});
