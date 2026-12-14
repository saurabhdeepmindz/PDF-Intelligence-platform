/**
 * @file    bring-your-own-keys-models.service.spec.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Tests of the tenant key rules. In plain words: these tests prove a key goes to the key service and only a masked reference comes back, that the key is never in an audit entry, that a failed save removes the new key, that withdrawal says what becomes unavailable, and that a retry has one effect.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-TEN01-009-S01 to S05, J01
 * @story    US-TEN01-009
 * @ac       AC-TEN-15, AC-TEN-16, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-04
 * @contract API-TEN-13
 * @subtask  ST-TEN01-009-BE-02
 */

import { AuditWriter } from '@pdf/audit-analytics';
import type { AuditRecord, AuditStore } from '@pdf/audit-analytics';
import { RequestValidator, StateGuard } from '@pdf/security';
import { IdempotencyInterceptor } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import type { IdempotencyRecord, IdempotencyStore } from '../../../../apps/platform-api/src/interceptors/idempotency.interceptor';
import { InMemoryKeyService, InMemoryKeysRepository } from '../testing/in-memory-keys-repository';
import { InMemoryTenantRepository } from '../testing/in-memory-tenant-repository';
import { BringYourOwnKeysModelsService } from './bring-your-own-keys-models.service';
import { DataIsolationRules } from './data-isolation.rules';
import { TenantOnboardingService } from './tenant-onboarding.service';

const PLATFORM = { userId: 'u-admin', tenantId: 'platform', sessionId: 's1', role: 'A3' };
const T1 = '00000000-0000-4000-8000-000000000001';
const TA1 = { userId: 'u-ta1', tenantId: T1, sessionId: 's2', role: 'A4' };
const PLAN = '11111111-1111-4111-8111-111111111111';
const DATA_KEY = Buffer.alloc(32, 9).toString('base64');
const DATA_KEY_2 = Buffer.alloc(32, 5).toString('base64');
const PROVIDER_KEY = 'sk-live-ABCDEFGHIJKLMNOPQRSTUV';
const path = { tenant_id: T1 };
const setData = (key = DATA_KEY) => ({ purpose: 'data', action: 'set', key });

async function build(opts: { auditDown?: boolean } = {}) {
  const tenants = new InMemoryTenantRepository();
  const keys = new InMemoryKeysRepository(tenants);
  const keyService = new InMemoryKeyService();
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
  const kv = new Map<string, IdempotencyRecord>();
  const idem: IdempotencyStore = {
    begin: async (k) => { const e = kv.get(k); if (!e) kv.set(k, { state: 'running' }); return e; },
    finish: async (k, r) => { kv.set(k, { state: 'done', result: r }); },
    forget: async (k) => { kv.delete(k); },
  };
  const interceptor = new IdempotencyInterceptor(idem);
  const onboarding = new TenantOnboardingService(tenants, new RequestValidator(), audit, interceptor, new StateGuard(), new DataIsolationRules(audit), { availableRegions: ['in-mumbai'], availableTiers: ['shared'], deletionWaitDays: 30 });
  await onboarding.createTenant(PLATFORM, { name: 'Alpha Hospital', shortCode: 'ALPHA', isolationTier: 'shared', region: 'in-mumbai', planId: PLAN });
  rows.length = 0;
  down = opts.auditDown ?? false;
  const service = new BringYourOwnKeysModelsService(tenants, keys, keyService, new RequestValidator(), audit, interceptor);
  return { service, tenants, keys, keyService, rows };
}
const fieldsOf = async (p: Promise<unknown>): Promise<string[]> => p.then(() => [], (e) => (e as { fields?: { field: string }[] }).fields?.map((f) => f.field) ?? [(e as Error).message]);

describe('BringYourOwnKeysModelsService', () => {
  it('J01 / AC-TEN-15: a data key goes to the key service; only a masked reference is returned and a reference row is kept', async () => {
    const b = await build();
    const v = await b.service.setTenantKeys(PLATFORM, path, setData());
    expect(v).toMatchObject({ purpose: 'data', origin: 'customer', status: 'set' });
    expect(v.keyRefMasked).toMatch(/^\*{4}\d{4}$/);
    expect([...b.keyService.material.values()]).toEqual([DATA_KEY]);
    const row = await b.keys.find(T1, 'data', undefined);
    expect(row?.keyRef).toMatch(/^kms-/);
    expect(JSON.stringify([v, row])).not.toContain(DATA_KEY);
  });
  it('AC-TEN-15: the key is never in an audit entry or an error, on success or on refusal', async () => {
    const b = await build();
    await b.service.setTenantKeys(PLATFORM, path, { purpose: 'provider', action: 'set', provider: 'openai', key: PROVIDER_KEY });
    await b.service.setTenantKeys(PLATFORM, path, { purpose: 'provider', action: 'set', provider: 'openai', key: 'ABCDEFGHIJKLMNOPQRSTUV-short' }).catch(() => undefined);
    const err = await b.service.setTenantKeys(PLATFORM, path, { purpose: 'data', action: 'set', key: 'SECRETSECRETSECRETSECRET' }).catch((e: Error) => e);
    const everything = JSON.stringify([b.rows, String(err), err]);
    for (const secret of [PROVIDER_KEY, 'SECRETSECRETSECRETSECRET']) expect(everything).not.toContain(secret);
    expect(b.rows.map((r) => r.result)).toEqual(['success', 'success', 'refused']);
  });
  it('refuses a key that fails the test check and tells the administrator why, saving nothing', async () => {
    const b = await build();
    expect(await fieldsOf(b.service.setTenantKeys(PLATFORM, path, setData('AAAA')))).toEqual(['key']);
    expect(b.keyService.material.size).toBe(0);
    expect(await b.keys.find(T1, 'data', undefined)).toBeUndefined();
  });
  it('replacing a key rotates it: new reference saved, old key removed from the key service', async () => {
    const b = await build();
    await b.service.setTenantKeys(PLATFORM, path, setData());
    const first = (await b.keys.find(T1, 'data', undefined))?.keyRef;
    const v = await b.service.setTenantKeys(PLATFORM, path, setData(DATA_KEY_2));
    expect(v.status).toBe('rotated');
    expect(v.rotatedAt).toBeInstanceOf(Date);
    expect([...b.keyService.material.keys()]).toHaveLength(1);
    expect(b.keyService.material.has(first as string)).toBe(false);
    expect([...b.keyService.material.values()]).toEqual([DATA_KEY_2]);
  });
  it('AC-TEN-16: withdrawing removes the reference and the key, and says what becomes unavailable', async () => {
    const b = await build();
    await b.service.setTenantKeys(PLATFORM, path, setData());
    const v = await b.service.setTenantKeys(PLATFORM, path, { purpose: 'data', action: 'withdraw' });
    expect(v).toMatchObject({ status: 'withdrawn', origin: 'platform' });
    expect(v.impact).toContain('can no longer be read');
    expect(await b.keys.find(T1, 'data', undefined)).toBeUndefined();
    expect(b.keyService.material.size).toBe(0);
    await expect(b.service.setTenantKeys(PLATFORM, path, { purpose: 'data', action: 'withdraw' })).rejects.toThrow('KEY_NOT_FOUND');
  });
  it('a data key and a provider key (per provider) live side by side', async () => {
    const b = await build();
    await b.service.setTenantKeys(PLATFORM, path, setData());
    await b.service.setTenantKeys(PLATFORM, path, { purpose: 'provider', action: 'set', provider: 'openai', key: PROVIDER_KEY });
    await b.service.setTenantKeys(PLATFORM, path, { purpose: 'provider', action: 'set', provider: 'anthropic', key: PROVIDER_KEY + 'Z' });
    expect(b.keyService.material.size).toBe(3);
    await b.service.setTenantKeys(PLATFORM, path, { purpose: 'provider', action: 'withdraw', provider: 'openai' });
    expect(b.keyService.material.size).toBe(2);
  });
  it('S04: when the audit cannot be written the key is not kept anywhere (reference row undone, new key removed from the key service)', async () => {
    const b = await build({ auditDown: true });
    await expect(b.service.setTenantKeys(PLATFORM, path, setData())).rejects.toThrow();
    expect(await b.keys.find(T1, 'data', undefined)).toBeUndefined();
    expect(b.keyService.material.size).toBe(0);
  });
  it('S01: a tenant administrator is refused and the refusal recorded; nothing is stored', async () => {
    const b = await build();
    await expect(b.service.setTenantKeys(TA1, path, setData())).rejects.toThrow('FORBIDDEN');
    expect(b.rows[0]).toMatchObject({ result: 'refused', actorId: 'u-ta1' });
    expect(b.keyService.material.size).toBe(0);
  });
  it('S02: a bad or unknown tenant identifier; a tenant being deleted', async () => {
    const b = await build();
    expect(await fieldsOf(b.service.setTenantKeys(PLATFORM, { tenant_id: 'nope' }, setData()))).toEqual(['tenant_id']);
    await expect(b.service.setTenantKeys(PLATFORM, { tenant_id: '00000000-0000-4000-8000-0000000000ff' }, setData())).rejects.toThrow('NOT_FOUND');
    b.tenants.rows.set(T1, { ...b.tenants.rows.get(T1)!, status: 'deleting' });
    await expect(b.service.setTenantKeys(PLATFORM, path, setData())).rejects.toThrow('TRANSITION_REFUSED');
    expect(b.keyService.material.size).toBe(0);
  });
  it('S05: the same idempotency key twice stores one key', async () => {
    const b = await build();
    const a = await b.service.setTenantKeys(PLATFORM, path, setData(), 'k1');
    const c = await b.service.setTenantKeys(PLATFORM, path, setData(), 'k1');
    expect(c).toEqual(a);
    expect(b.keyService.material.size).toBe(1);
    expect(b.rows.filter((r) => r.result === 'success')).toHaveLength(1);
  });
});
