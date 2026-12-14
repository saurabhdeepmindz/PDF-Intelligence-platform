/**
 * @file    database.int.spec.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Database tests of the price and call records. In plain words: these tests prove prices keep their history, a call is saved once, figures are summed and grouped in the database, and bad rows are refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @tc       TC-AIG01-009-S04
 * @story    US-AIG01-009
 * @ac       AC-AIG-12, AC-AIG-13, AC-SEC-PADM-12-01, AC-SEC-PADM-12-03
 * @contract API-AIG-11
 * @subtask  ST-AIG01-009-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { PrismaMultiProviderSupportRepository } from '../multi-provider-support';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaTokenCostTrackingRepository } from './database';

describeWithDatabase('PrismaTokenCostTrackingRepository', () => {
  let db: PrismaClient;
  let repo: PrismaTokenCostTrackingRepository;
  let t1: string;
  let t2: string;
  let provider: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000b6';
  const DOC = '00000000-0000-4000-8000-0000000000d2';
  const base = () => ({ feature: 'extraction', task: 'extract', providerId: provider, model: 'm-1', inputTokens: 1000, outputTokens: 500, costMicro: 450, priced: true, cached: false, occurredAt: new Date('2026-12-10T10:00:00Z') });

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const mk = async () => (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Cost ${Math.random()}`, shortCode: `K${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    t1 = await mk();
    t2 = await mk();
    const providers = new PrismaMultiProviderSupportRepository(db);
    provider = (await providers.inTransaction((tx) => providers.create(tx, { name: `Cost provider ${Math.random()}`, kind: 'cloud', adapter: 'openai', enabled: true, actorId: actor }))).id;
    repo = new PrismaTokenCostTrackingRepository(db);
  });
  afterAll(async () => {
    await db.aiCall.deleteMany({ where: { tenantId: { in: [t1, t2] } } });
    await db.aiProvider.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('keeps every price and finds the one valid at a time', async () => {
    const a = await repo.addPrice({ providerId: provider, model: 'm-1', inputPriceMicro: 100, outputPriceMicro: 200, validFrom: new Date('2026-12-01T00:00:00Z'), actorId: actor });
    const b = await repo.addPrice({ providerId: provider, model: 'm-1', inputPriceMicro: 300, outputPriceMicro: 400, validFrom: new Date('2026-12-10T00:00:00Z'), actorId: actor });
    expect((await repo.findPrice(provider, 'm-1', new Date('2026-12-05T00:00:00Z')))?.id).toBe(a.id);
    expect((await repo.findPrice(provider, 'm-1', new Date('2026-12-10T00:00:00Z')))?.id).toBe(b.id);
    expect(await repo.findPrice(provider, 'm-1', new Date('2026-11-30T00:00:00Z'))).toBeUndefined();
    await expect(repo.addPrice({ providerId: provider, model: 'm-1', inputPriceMicro: 1, outputPriceMicro: 1, validFrom: new Date('2026-12-10T00:00:00Z'), actorId: actor })).rejects.toThrow('PRICE_EXISTS');
    await expect(db.priceTable.create({ data: { providerId: provider, model: 'm-2', inputPriceMicro: -1n, outputPriceMicro: 1n, validFrom: new Date(), createdBy: actor } })).rejects.toThrow();
  });
  it('saves a call once per tenant and request', async () => {
    const a = await repo.saveCall({ ...base(), tenantId: t1, requestId: 'req-once-0001', documentId: DOC });
    const b = await repo.saveCall({ ...base(), tenantId: t1, requestId: 'req-once-0001', costMicro: 999 });
    expect([a.created, b.created, b.record.id === a.record.id, b.record.costMicro]).toEqual([true, false, true, 450]);
    expect((await repo.saveCall({ ...base(), tenantId: t2, requestId: 'req-once-0001' })).created).toBe(true);
  });
  it('sums and groups in the database, with the cached and unpriced counts', async () => {
    await repo.saveCall({ ...base(), tenantId: t1, requestId: 'req-sum-0002', cached: true, costMicro: 0 });
    await repo.saveCall({ ...base(), tenantId: t1, requestId: 'req-sum-0003', priced: false, costMicro: 0, feature: 'search' });
    const f = { from: new Date('2026-12-10T00:00:00Z'), toExclusive: new Date('2026-12-11T00:00:00Z') };
    expect(await repo.totals({ ...f, tenantId: t1 })).toEqual({ calls: 3, inputTokens: 3000, outputTokens: 1500, costMicro: 450, cachedCalls: 1, unpricedCalls: 1 });
    expect((await repo.groups({ ...f, tenantId: t1 }, 'feature', 10)).map((g) => [g.key, g.calls, g.unpricedCalls])).toEqual([['extraction', 2, 0], ['search', 1, 1]]);
    expect((await repo.groups({ ...f, tenantId: t1 }, 'document', 10)).map((g) => g.key).sort()).toEqual([DOC, 'none']);
    expect((await repo.groups({ ...f }, 'tenant', 1))).toHaveLength(1);
    expect((await repo.totals({ tenantId: t1, from: new Date('2026-12-11T00:00:00Z') })).calls).toBe(0);
  });
  it('lists calls in pages, only of the filter', async () => {
    const first = await repo.listCalls({ tenantId: t1 }, { limit: 2 });
    expect(first.items).toHaveLength(2);
    const next = await repo.listCalls({ tenantId: t1 }, { limit: 2, cursor: first.nextCursor });
    expect(next.items).toHaveLength(1);
    expect(next.nextCursor).toBeUndefined();
    expect((await repo.listCalls({ tenantId: t2 }, { limit: 10 })).items.every((c) => c.tenantId === t2)).toBe(true);
  });
  it('the database refuses negative tokens and a call of an unknown tenant', async () => {
    await expect(repo.saveCall({ ...base(), tenantId: t1, requestId: 'req-bad-0004', inputTokens: -1 })).rejects.toThrow();
    await expect(repo.saveCall({ ...base(), tenantId: '00000000-0000-4000-8000-0000000009dd', requestId: 'req-bad-0005' })).rejects.toThrow();
  });
});
