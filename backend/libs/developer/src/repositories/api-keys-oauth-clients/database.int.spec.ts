/**
 * @file    database.int.spec.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Tests of the credential store on a real database. In plain words: keys and clients are kept per tenant, a key of another tenant is never found, a revoke keeps its first time, and the secret hash is never returned.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-007
 * @ac       AC-DEV-19, AC-DEV-20, AC-DEV-21, AC-DEV-22, AC-DEV-23, AC-SEC-DEV-01, AC-SEC-DEV-02, AC-SEC-DEV-03, AC-SEC-DEV-04
 * @contract API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07
 * @subtask  ST-DEV01-007-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaCredentialsRepository } from './database';

describeWithDatabase('PrismaCredentialsRepository', () => {
  let db: PrismaClient;
  let repo: PrismaCredentialsRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000c8';
  const tag = Math.random().toString(16).slice(2, 10);
  const key = (tenantId: string, n: string, extra: object = {}) => ({ tenantId, keyId: `key_${tag}${n}`, name: `Key ${n}`, secretHash: 'scrypt$hash', allowedOperations: ['jobs.read'], actorId: actor, ...extra });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Cred ${n} ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaCredentialsRepository(db);
  });
  afterAll(async () => {
    await db.oauthClient.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.applicationKey.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('makes a key and reads it back without any secret', async () => {
    const k = await repo.createKey(key(t1, 'a'));
    expect(k).toMatchObject({ tenantId: t1, keyId: `key_${tag}a`, allowedOperations: ['jobs.read'] });
    expect(JSON.stringify(k)).not.toMatch(/hash|scrypt/i);
    await expect(repo.createKey(key(t2, 'a'))).rejects.toThrow();   // a key id is never used twice
  });
  it('counts live keys: not revoked and not expired', async () => {
    await repo.createKey(key(t1, 'b', { expiresAt: new Date('2020-01-01T00:00:00Z') }));
    await repo.createKey(key(t1, 'c', { expiresAt: new Date('2099-01-01T00:00:00Z') }));
    expect(await repo.countLiveKeys(t1, new Date('2026-12-16T00:00:00Z'))).toBe(2);
    expect(await repo.countLiveKeys(t2, new Date())).toBe(0);
  });
  it('lists newest first, in pages, for one tenant, and refuses a cursor it did not make', async () => {
    const all = (await repo.listKeys({ tenantId: t1, limit: 10 })).items.map((k) => k.keyId);
    expect(all).toEqual([`key_${tag}c`, `key_${tag}b`, `key_${tag}a`]);
    const first = await repo.listKeys({ tenantId: t1, limit: 2 });
    expect((await repo.listKeys({ tenantId: t1, limit: 2, cursor: first.nextCursor })).items.map((k) => k.keyId)).toEqual([`key_${tag}a`]);
    expect((await repo.listKeys({ tenantId: t2, limit: 10 })).items).toEqual([]);
    await expect(repo.listKeys({ limit: 1, cursor: Buffer.from('nope').toString('base64url') })).rejects.toThrow('CURSOR_INVALID');
  });
  it('rotates only a live key of the tenant, and revokes once', async () => {
    expect(await repo.rotateKey({ tenantId: t2, keyId: `key_${tag}a`, secretHash: 'scrypt$new', actorId: actor })).toBeUndefined();
    expect((await db.applicationKey.findUniqueOrThrow({ where: { keyId: `key_${tag}a` } })).secretHash).toBe('scrypt$hash');
    expect(await repo.rotateKey({ tenantId: t1, keyId: `key_${tag}a`, secretHash: 'scrypt$new', actorId: actor })).toMatchObject({ keyId: `key_${tag}a` });
    expect((await db.applicationKey.findUniqueOrThrow({ where: { keyId: `key_${tag}a` } })).secretHash).toBe('scrypt$new');
    const at = new Date('2026-12-16T10:00:00Z');
    expect((await repo.revokeKey({ tenantId: t1, keyId: `key_${tag}a`, actorId: actor, at }))?.revokedAt).toEqual(at);
    expect((await repo.revokeKey({ tenantId: t1, keyId: `key_${tag}a`, actorId: actor, at: new Date() }))?.revokedAt).toEqual(at);
    expect(await repo.rotateKey({ tenantId: t1, keyId: `key_${tag}a`, secretHash: 'scrypt$later', actorId: actor })).toBeUndefined();
    expect(await repo.revokeKey({ tenantId: t2, keyId: `key_${tag}c`, actorId: actor, at })).toBeUndefined();
    expect((await db.applicationKey.findUniqueOrThrow({ where: { keyId: `key_${tag}c` } })).revokedAt).toBeNull();
  });
  it('keeps OAuth clients per tenant and deletes only the tenants own', async () => {
    const c = await repo.createClient({ tenantId: t1, clientId: `cli_${tag}a`, name: 'Web portal', secretHash: 'scrypt$hash', redirectUris: ['https://app.example.com/cb'], scopes: ['jobs:read'], actorId: actor });
    expect(c).toMatchObject({ clientId: `cli_${tag}a`, redirectUris: ['https://app.example.com/cb'], scopes: ['jobs:read'] });
    expect(JSON.stringify(c)).not.toMatch(/hash|scrypt/i);
    expect(await repo.countClients(t1)).toBe(1);
    expect((await repo.listClients({ tenantId: t2, limit: 10 })).items).toEqual([]);
    expect(await repo.deleteClient({ tenantId: t2, clientId: `cli_${tag}a` })).toBeUndefined();
    expect(await repo.countClients(t1)).toBe(1);
    expect((await repo.deleteClient({ tenantId: t1, clientId: `cli_${tag}a` }))?.clientId).toBe(`cli_${tag}a`);
    expect(await repo.countClients(t1)).toBe(0);
  });
  it('refuses a client name that is too short, and knows whether a tenant exists', async () => {
    await expect(repo.createClient({ tenantId: t1, clientId: `cli_${tag}z`, name: 'x', secretHash: 'scrypt$h', redirectUris: [], scopes: [], actorId: actor })).rejects.toThrow();
    expect(await repo.tenantExists(t1)).toBe(true);
    expect(await repo.tenantExists('00000000-0000-4000-8000-0000000000ff')).toBe(false);
  });
});
