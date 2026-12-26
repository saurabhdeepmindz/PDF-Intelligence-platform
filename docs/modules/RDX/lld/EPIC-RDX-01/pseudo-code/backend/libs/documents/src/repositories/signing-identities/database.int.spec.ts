/**
 * @file    database.int.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the database store of signing identities against a real database. In plain words: the tenant is on every read and every removal; a name or a certificate is kept once per tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/signing-identities/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-004
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-31, API-DOC-50, API-DOC-51, API-DOC-52
 * @subtask  ST-RDX01-004-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaSigningIdentitiesRepository } from './database';
import type { SigningIdentityRow } from './contract';

describeWithDatabase('PrismaSigningIdentitiesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaSigningIdentitiesRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const row = (tenantId: string, name: string, fingerprint: string): SigningIdentityRow => ({ id: randomUUID(), tenantId, name, provider: 'builtin', subject: 'O=Test, CN=Signer', issuer: 'O=Test, CN=Root', fingerprint, notAfter: new Date('2040-01-01T00:00:00Z'), certificatePem: 'cert text', sealedKey: 'v1.sealed', createdBy: actor, createdAt: new Date('2026-12-26T10:00:00Z') });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Identities ${n} ${randomUUID()}`, shortCode: `K${randomUUID().slice(0, 8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaSigningIdentitiesRepository(db);
  });
  afterAll(async () => {
    await db.signingIdentity.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('keeps, lists and finds the identities of a tenant, and no other tenant sees them (AC-RDX-17, AC-SEC-RDX-01)', async () => {
    const z = await repo.save(row(t1, 'Zed', 'FP-Z'));
    await repo.save(row(t1, 'Alpha', 'FP-A'));
    await repo.save(row(t2, 'Beta', 'FP-B'));
    expect((await repo.list(t1)).map((r) => r.name)).toEqual(['Alpha', 'Zed']);
    expect((await repo.list(t2)).map((r) => r.name)).toEqual(['Beta']);
    expect((await repo.find(t1, z.id))?.sealedKey).toBe('v1.sealed');
    expect(await repo.find(t2, z.id)).toBeUndefined();
  });
  it('keeps a name once and a certificate once per tenant, but the same certificate may serve two tenants', async () => {
    await expect(repo.save(row(t1, 'Zed', 'FP-OTHER'))).rejects.toMatchObject({ message: 'VALIDATION_FAILED' });
    await expect(repo.save(row(t1, 'Other name', 'FP-Z'))).rejects.toMatchObject({ message: 'VALIDATION_FAILED' });
    await expect(repo.save(row(t2, 'Zed', 'FP-Z'))).resolves.toMatchObject({ tenantId: t2 });
  });
  it('removes only an identity of the own tenant (AC-SEC-RDX-01)', async () => {
    const mine = (await repo.list(t1))[0];
    expect(await repo.remove(t2, mine.id)).toBe(false);
    expect(await repo.remove(t1, mine.id)).toBe(true);
    expect(await repo.remove(t1, mine.id)).toBe(false);
  });
});
