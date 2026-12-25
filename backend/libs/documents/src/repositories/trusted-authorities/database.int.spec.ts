/**
 * @file    database.int.spec.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Tests of the database store of trusted authorities against a real database. In plain words: the tenant is on every read and every removal; a name or a certificate is kept once per tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/trusted-authorities/database.int.spec.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-003
 * @ac       AC-RDX-13, AC-SEC-RDX-01, AC-SEC-RDX-02
 * @contract API-DOC-47, API-DOC-48, API-DOC-49
 * @subtask  ST-RDX01-003-BE-03
 */


import { randomUUID } from 'node:crypto';
import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaTenantOnboardingRepository } from '../../../../tenancy/src/repositories/tenant-onboarding';
import { PrismaTrustedAuthoritiesRepository } from './database';
import type { TrustedAuthorityRow } from './contract';

describeWithDatabase('PrismaTrustedAuthoritiesRepository', () => {
  let db: PrismaClient;
  let repo: PrismaTrustedAuthoritiesRepository;
  let t1: string;
  let t2: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000cf';
  const row = (tenantId: string, name: string, fingerprint: string): TrustedAuthorityRow => ({ id: randomUUID(), tenantId, name, subject: 'O=Test, CN=Root', fingerprint, pem: '-----BEGIN CERTIFICATE-----\nAAAA\n-----END CERTIFICATE-----', notAfter: new Date('2040-01-01T00:00:00Z'), createdBy: actor, createdAt: new Date('2026-12-25T10:00:00Z') });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const make = async (n: string) => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Authorities ${n} ${randomUUID()}`, shortCode: `K${randomUUID().slice(0, 8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await make('one'); t2 = await make('two');
    repo = new PrismaTrustedAuthoritiesRepository(db);
  });
  afterAll(async () => {
    await db.trustedAuthority.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.tenant.deleteMany({ where: { id: { in: [t1, t2] } } });
    await db.$disconnect();
  });

  it('keeps and lists the authorities of a tenant by name, and no other tenant sees them (AC-RDX-13, AC-SEC-RDX-01)', async () => {
    await repo.save(row(t1, 'Zed', 'FP-Z'));
    await repo.save(row(t1, 'Alpha', 'FP-A'));
    await repo.save(row(t2, 'Beta', 'FP-B'));
    expect((await repo.list(t1)).map((r) => r.name)).toEqual(['Alpha', 'Zed']);
    expect((await repo.list(t2)).map((r) => r.name)).toEqual(['Beta']);
  });
  it('keeps a name once and a certificate once per tenant, but the same certificate may serve two tenants', async () => {
    await expect(repo.save(row(t1, 'Zed', 'FP-OTHER'))).rejects.toMatchObject({ message: 'VALIDATION_FAILED' });
    await expect(repo.save(row(t1, 'Other name', 'FP-Z'))).rejects.toMatchObject({ message: 'VALIDATION_FAILED' });
    await expect(repo.save(row(t2, 'Zed', 'FP-Z'))).resolves.toMatchObject({ tenantId: t2 });
  });
  it('removes only an authority of the own tenant (AC-SEC-RDX-01)', async () => {
    const mine = (await repo.list(t1))[0];
    expect(await repo.remove(t2, mine.id)).toBe(false);
    expect(await repo.remove(t1, mine.id)).toBe(true);
    expect(await repo.remove(t1, mine.id)).toBe(false);
    expect((await repo.list(t1)).map((r) => r.name)).toEqual(['Zed']);
  });
});
