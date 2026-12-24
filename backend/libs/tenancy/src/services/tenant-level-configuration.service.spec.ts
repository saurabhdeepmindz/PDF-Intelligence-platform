/**
 * @file    tenant-level-configuration.service.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the tenant-level configuration rules. In plain words: these tests prove who may read and change settings, that a
 * change is saved with its audit entry or not at all, that a retry has no second effect, and that exports are queued.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-006-S01 to S05, J01, P01
 * @story    US-TEN01-006
 * @ac       AC-TEN-07, AC-SEC-PADM-05-01 to AC-SEC-PADM-05-05
 * @contract API-TEN-04, API-TEN-09, API-TEN-10, API-TEN-18
 * @subtask  ST-TEN01-006-BE-02
 */
import { AuditWriter } from '@pdf/audit-analytics';
import type { AuditRecord, AuditStore } from '@pdf/audit-analytics';
import { RequestValidator, StateGuard } from '@pdf/security';
import { IdempotencyInterceptor } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import type { IdempotencyRecord, IdempotencyStore } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import { InMemorySettingsRepository } from '../testing/in-memory-settings-repository';
import { InMemoryTenantRepository } from '../testing/in-memory-tenant-repository';
import { PLATFORM_DEFAULTS } from '../tenant-settings-rules';
import { DataIsolationRules } from './data-isolation.rules';
import { TenantLevelConfigurationService } from './tenant-level-configuration.service';
import { TenantOnboardingService } from './tenant-onboarding.service';

const PLATFORM = { userId: 'u-admin', tenantId: 'platform', sessionId: 's1', role: 'A3' };
const OWN_ID = '00000000-0000-4000-8000-000000000001';
const OTHER_ID = '00000000-0000-4000-8000-000000000002';
const TENANT_ADMIN = { userId: 'u-ta', tenantId: OWN_ID, sessionId: 's2', role: 'A4' };
const PLAN = '11111111-1111-4111-8111-111111111111';

async function build(opts: { auditDown?: boolean } = {}) {
  const tenants = new InMemoryTenantRepository();
  const settings = new InMemorySettingsRepository(tenants);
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
  const queued: { tenantId: string; by: string; scope: string }[] = [];
  const exportPort = { enqueue: async (tenantId: string, by: string, scope: string) => { queued.push({ tenantId, by, scope }); return { jobId: `export-${queued.length}` }; } };
  const interceptor = new IdempotencyInterceptor(idem);
  const isolation = new DataIsolationRules(audit);
  const service = new TenantLevelConfigurationService(tenants, settings, new RequestValidator(), audit, interceptor, isolation, exportPort);
  const onboarding = new TenantOnboardingService(tenants, new RequestValidator(), audit, interceptor, new StateGuard(), isolation,
    { availableRegions: ['in-mumbai'], availableTiers: ['shared'], deletionWaitDays: 30 });
  // The in-memory repository numbers tenants 1, 2 ...: the first is OWN_ID and the second OTHER_ID.
  await onboarding.createTenant(PLATFORM, { name: 'Alpha Hospital', shortCode: 'ALPHA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN });
  await onboarding.createTenant(PLATFORM, { name: 'Beta Clinic', shortCode: 'BETA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN });
  rows.length = 0;
  down = opts.auditDown ?? false;
  return { service, tenants, settings, rows, queued };
}
const fieldsOf = async (p: Promise<unknown>): Promise<string[]> => p.then(() => [], (e) => (e as { fields?: { field: string }[] }).fields?.map((f) => f.field) ?? [(e as Error).message]);

describe('TenantLevelConfigurationService', () => {
  describe('API-TEN-09 getCurrentTenant', () => {
    it('J01 / FR-154.2: a tenant that chose nothing sees every platform default marked as a default', async () => {
      const b = await build();
      const r = await b.service.getCurrentTenant(TENANT_ADMIN);
      expect(r.tenant.id).toBe(OWN_ID);
      expect(r.settings.values).toEqual(PLATFORM_DEFAULTS);
      expect(new Set(Object.values(r.settings.sources))).toEqual(new Set(['platform_default']));
    });
    it('S01: a platform administrator has no own tenant, so the call is refused and recorded', async () => {
      const b = await build();
      await expect(b.service.getCurrentTenant(PLATFORM)).rejects.toThrow('FORBIDDEN');
      expect(b.rows[0]).toMatchObject({ action: 'tenant.settings_read', result: 'refused' });
    });
    it('S02: the tenant is the session\'s; the request has no way to name another', async () => {
      const b = await build();
      await b.service.updateCurrentTenant(TENANT_ADMIN, { max_console_users: 9 });
      expect((await b.service.getCurrentTenant({ ...TENANT_ADMIN, tenantId: OTHER_ID })).settings.values.max_console_users).toBe(50);
    });
  });

  describe('API-TEN-10 updateCurrentTenant', () => {
    it('J01 / FR-154.3: saves the change, shows it as a tenant choice and leaves the other settings as defaults', async () => {
      const b = await build();
      const r = await b.service.updateCurrentTenant(TENANT_ADMIN, { max_console_users: 12, enabled_modules: ['documents'] });
      expect(r.settings.values).toMatchObject({ max_console_users: 12, enabled_modules: ['documents'], restore_window_days: 30 });
      expect(r.settings.sources).toMatchObject({ max_console_users: 'tenant', enabled_modules: 'tenant', time_zone: 'platform_default' });
    });
    it('S04 / FR-154.4: the audit entry names who, the tenant and the old and new value of each change', async () => {
      const b = await build();
      await b.service.updateCurrentTenant(TENANT_ADMIN, { max_console_users: 12 });
      expect(b.rows[0]).toMatchObject({ actorId: 'u-ta', action: 'tenant.settings_changed', tenantId: OWN_ID, result: 'success',
        detail: { changes: [{ setting: 'max_console_users', old: 50, new: 12 }] } });
    });
    it('S04: when the audit cannot be written nothing is saved', async () => {
      const b = await build({ auditDown: true });
      await expect(b.service.updateCurrentTenant(TENANT_ADMIN, { max_console_users: 12 })).rejects.toThrow();
      expect((await b.service.getCurrentTenant(TENANT_ADMIN)).settings.sources.max_console_users).toBe('platform_default');
    });
    it('S03: a hostile value is refused with the field named, nothing is saved, and the refusal is audited without the value', async () => {
      const b = await build();
      expect(await fieldsOf(b.service.updateCurrentTenant(TENANT_ADMIN, { product_name: "x'; DROP TABLE tenants;--", max_console_users: 5 }))).toEqual(['product_name']);
      expect(b.settings.rows.size).toBe(0);
      expect(b.rows[0]).toMatchObject({ result: 'refused', detail: { fields: ['product_name'] } });
      expect(JSON.stringify(b.rows[0])).not.toContain('DROP TABLE');
    });
    it('S05: the same request with the same key twice has one effect and one audit entry', async () => {
      const b = await build();
      const a = await b.service.updateCurrentTenant(TENANT_ADMIN, { max_console_users: 12 }, 'k1');
      const c = await b.service.updateCurrentTenant(TENANT_ADMIN, { max_console_users: 12 }, 'k1');
      expect(c).toEqual(a);
      expect(b.rows.filter((r) => r.action === 'tenant.settings_changed')).toHaveLength(1);
    });
    it('a reset sends a setting back to the platform default', async () => {
      const b = await build();
      await b.service.updateCurrentTenant(TENANT_ADMIN, { product_name: 'Alpha Reader' });
      const r = await b.service.updateCurrentTenant(TENANT_ADMIN, { reset: ['product_name'] });
      expect(r.settings.values.product_name).toBe(PLATFORM_DEFAULTS.product_name);
      expect(r.settings.sources.product_name).toBe('platform_default');
    });
    it('a change that alters nothing writes no row and no audit entry', async () => {
      const b = await build();
      await b.service.updateCurrentTenant(TENANT_ADMIN, { reset: ['time_zone'] });
      expect(b.settings.rows.size).toBe(0);
      expect(b.rows).toHaveLength(0);
    });
    it('a platform administrator cannot use the own-tenant call', async () => {
      const b = await build();
      await expect(b.service.updateCurrentTenant(PLATFORM, { max_console_users: 3 })).rejects.toThrow('FORBIDDEN');
    });
    it('a tenant being deleted or removed cannot change settings', async () => {
      const b = await build();
      b.tenants.rows.set(OWN_ID, { ...b.tenants.rows.get(OWN_ID)!, status: 'deleting' });
      await expect(b.service.updateCurrentTenant(TENANT_ADMIN, { max_console_users: 3 })).rejects.toThrow('TRANSITION_REFUSED');
      expect(b.rows[0]).toMatchObject({ result: 'refused' });
    });
  });

  describe('API-TEN-04 updateTenant', () => {
    it('S01: only a platform administrator may change another tenant', async () => {
      const b = await build();
      await expect(b.service.updateTenant(TENANT_ADMIN, { tenant_id: OTHER_ID }, { max_console_users: 3 })).rejects.toThrow('FORBIDDEN');
      expect(b.rows[0]).toMatchObject({ result: 'refused', actorId: 'u-ta' });
    });
    it('J01: the administrator changes the settings of the tenant named in the path', async () => {
      const b = await build();
      const r = await b.service.updateTenant(PLATFORM, { tenant_id: OTHER_ID }, { restore_window_days: 60 });
      expect(r.tenant.id).toBe(OTHER_ID);
      expect(r.settings.values.restore_window_days).toBe(60);
      expect((await b.service.getCurrentTenant(TENANT_ADMIN)).settings.values.restore_window_days).toBe(30);
      expect(b.rows[0]).toMatchObject({ tenantId: OTHER_ID, actorId: 'u-admin' });
    });
    it('can rename the tenant; a name already used is refused and nothing is saved', async () => {
      const b = await build();
      const r = await b.service.updateTenant(PLATFORM, { tenant_id: OWN_ID }, { name: 'Alpha Hospital Group', max_console_users: 8 });
      expect(r.tenant.name).toBe('Alpha Hospital Group');
      expect(await fieldsOf(b.service.updateTenant(PLATFORM, { tenant_id: OWN_ID }, { name: 'Beta Clinic', max_console_users: 9 }))).toEqual(['name']);
      expect((await b.service.getCurrentTenant(TENANT_ADMIN)).settings.values.max_console_users).toBe(8);
    });
    it('S02: a bad or unknown tenant identifier is refused', async () => {
      const b = await build();
      expect(await fieldsOf(b.service.updateTenant(PLATFORM, { tenant_id: 'not-an-id' }, { max_console_users: 3 }))).toEqual(['tenant_id']);
      await expect(b.service.updateTenant(PLATFORM, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }, { max_console_users: 3 })).rejects.toThrow('NOT_FOUND');
    });
  });

  describe('API-TEN-18 createTenantExport', () => {
    it('J01: queues the export for the caller\'s own tenant and returns the job reference', async () => {
      const b = await build();
      const job = await b.service.createTenantExport(TENANT_ADMIN, { scope: 'settings' });
      expect(job).toEqual({ job_id: 'export-1', status_path: '/api/v1/jobs/export-1' });
      expect(b.queued).toEqual([{ tenantId: OWN_ID, by: 'u-ta', scope: 'settings' }]);
      expect(b.rows[0]).toMatchObject({ action: 'tenant.export_requested', result: 'success', tenantId: OWN_ID });
    });
    it('S05: the same key twice queues one export', async () => {
      const b = await build();
      await b.service.createTenantExport(TENANT_ADMIN, { scope: 'all' }, 'e1');
      await b.service.createTenantExport(TENANT_ADMIN, { scope: 'all' }, 'e1');
      expect(b.queued).toHaveLength(1);
    });
    it('S01 and S03: a platform administrator is refused; an unknown scope is refused with the field named', async () => {
      const b = await build();
      await expect(b.service.createTenantExport(PLATFORM, { scope: 'all' })).rejects.toThrow('FORBIDDEN');
      expect(await fieldsOf(b.service.createTenantExport(TENANT_ADMIN, { scope: 'everything', extra: 1 }))).toEqual(expect.arrayContaining(['scope', 'extra']));
      expect(b.queued).toHaveLength(0);
    });

  describe('US-PUB01-005 viewer theme', () => {
    it('keeps a readable theme and shows it with the other settings', async () => {
      const b = await build();
      const r = await b.service.updateCurrentTenant(TENANT_ADMIN, { viewer_text_colour: '#000000', viewer_background_colour: '#FFF8E7', viewer_font: 'serif' });
      expect(r.settings.values).toMatchObject({ viewer_text_colour: '#000000', viewer_background_colour: '#FFF8E7', viewer_font: 'serif', viewer_logo_url: '' });
      expect(r.settings.sources).toMatchObject({ viewer_font: 'tenant', viewer_logo_url: 'platform_default' });
    });
    it('refuses colours that are hard to read together and stores nothing', async () => {
      const b = await build();
      await expect(b.service.updateCurrentTenant(TENANT_ADMIN, { viewer_text_colour: '#CCCCCC' })).rejects.toThrow('VALIDATION_FAILED');
      expect((await b.service.getCurrentTenant(TENANT_ADMIN)).settings.values.viewer_text_colour).toBe('#1A1A1A');
    });
    it('refuses a background that makes the saved text colour unreadable', async () => {
      const b = await build();
      await b.service.updateCurrentTenant(TENANT_ADMIN, { viewer_text_colour: '#000000' });
      await expect(b.service.updateCurrentTenant(TENANT_ADMIN, { viewer_background_colour: '#111111' })).rejects.toThrow('VALIDATION_FAILED');
    });
    it('refuses a reset that would bring back an unreadable pair', async () => {
      const b = await build();
      await b.service.updateCurrentTenant(TENANT_ADMIN, { viewer_text_colour: '#FFFFFF', viewer_background_colour: '#000000' });
      await expect(b.service.updateCurrentTenant(TENANT_ADMIN, { reset: ['viewer_text_colour'] })).rejects.toThrow('VALIDATION_FAILED');
    });
  });
  });
});
