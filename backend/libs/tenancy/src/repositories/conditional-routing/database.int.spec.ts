/**
 * @file    database.int.spec.ts
 * @module  EPIC-PIP-01 Pipelines, profiles, jobs and processing logs
 *
 * @description
 * Database test of the routing records. In plain words: rules are saved per pipeline on the version the caller read, a change on an old version writes nothing, and the database refuses a bad version or a list that is not a list.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-PIP01-011
 * @ac       AC-PIP-21, AC-PIP-22, AC-PIP-23, AC-SEC-PIP-01, AC-SEC-PIP-02, AC-SEC-PIP-03, AC-SEC-PIP-04
 * @contract API-PIP-07, API-PIP-08
 * @tc       TC-PIP01-011-D01
 * @subtask  ST-PIP01-011-BE-03
 */


import { createDatabaseClient } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import { describeWithDatabase, TEST_DATABASE_URL } from '../../../../db/src/test-database';
import { checkRules } from '../../routing-rules';
import { RequestValidator } from '@pdf/security';
import { PrismaTenantOnboardingRepository } from '../tenant-onboarding';
import { PrismaConditionalRoutingRepository } from './database';

describeWithDatabase('PrismaConditionalRoutingRepository', () => {
  let db: PrismaClient;
  let repo: PrismaConditionalRoutingRepository;
  let pipelineId: string;
  const planId = '00000000-0000-4000-8000-000000000003';
  const actor = '00000000-0000-4000-8000-0000000000bf';
  const rules = JSON.parse(JSON.stringify(checkRules(new RequestValidator(), [{ name: 'low scan', when: { field: 'confidence', op: 'lt', value: 0.8 }, then: { action: 'send_to_review' } }])));

  beforeAll(async () => {
    db = createDatabaseClient(TEST_DATABASE_URL as string);
    await db.plan.upsert({ where: { id: planId }, update: {}, create: { id: planId, code: 'settings-plan', name: 'Settings plan' } });
    const tenants = new PrismaTenantOnboardingRepository(db);
    const t1 = (await tenants.inTransaction((tx) => tenants.save(tx, { name: `Route ${Math.random()}`, shortCode: `R${Math.floor(Math.random() * 1e8)}`, isolationTier: 'shared', region: 'in-mumbai', planId, status: 'active', actorId: actor }))).id;
    pipelineId = (await db.pipeline.create({ data: { scopeKey: t1, tenantId: t1, name: 'mine', description: 'A copy.', steps: [{ step: 'validate', enabled: true, options: {} }] as never, createdBy: actor } })).id;
    repo = new PrismaConditionalRoutingRepository(db);
  });
  afterAll(async () => {
    await db.pipeline.deleteMany({ where: { createdBy: actor } });
    await db.tenant.deleteMany({ where: { createdBy: actor } });
    await db.$disconnect();
  });

  it('finds a pipeline with its scope; an unknown one is not found; no rules are saved at first', async () => {
    expect(await repo.findPipeline(pipelineId)).toMatchObject({ id: pipelineId, predefined: false });
    expect(await repo.findPipeline('00000000-0000-4000-8000-00000000ffff')).toBeUndefined();
    expect(await repo.get(pipelineId)).toBeUndefined();
  });

  it('saves version 1 and then version 2 on the version the caller read', async () => {
    const one = await repo.inTransaction((tx) => repo.save(tx, { pipelineId, rules, expectedVersion: 0, actorId: actor }));
    expect(one).toMatchObject({ version: 1, rules });
    const two = await repo.inTransaction((tx) => repo.save(tx, { pipelineId, rules: [], expectedVersion: 1, actorId: actor }));
    expect(two).toMatchObject({ version: 2, rules: [] });
  });

  it('a change on an old version, or a first save when rules exist, writes nothing', async () => {
    expect(await repo.inTransaction((tx) => repo.save(tx, { pipelineId, rules, expectedVersion: 1, actorId: actor }))).toBeUndefined();
    expect(await repo.inTransaction((tx) => repo.save(tx, { pipelineId, rules, expectedVersion: 0, actorId: actor }))).toBeUndefined();
    expect((await repo.get(pipelineId))?.version).toBe(2);
  });

  it('undoes the save when a later step of the transaction fails', async () => {
    await expect(repo.inTransaction(async (tx) => { await repo.save(tx, { pipelineId, rules, expectedVersion: 2, actorId: actor }); throw new Error('LATER_STEP_FAILED'); })).rejects.toThrow('LATER_STEP_FAILED');
    expect((await repo.get(pipelineId))?.version).toBe(2);
  });

  it('the database refuses a version below 1, rules that are not a list, and more than 20 rules', async () => {
    await expect(db.pipelineRoutingRules.update({ where: { pipelineId }, data: { version: 0 } })).rejects.toThrow();
    await expect(db.pipelineRoutingRules.update({ where: { pipelineId }, data: { rules: { a: 1 } } })).rejects.toThrow();
    await expect(db.pipelineRoutingRules.update({ where: { pipelineId }, data: { rules: Array.from({ length: 21 }, () => ({})) } })).rejects.toThrow();
  });

  it('the rules go away with the pipeline', async () => {
    await db.pipeline.delete({ where: { id: pipelineId } });
    expect(await db.pipelineRoutingRules.count({ where: { pipelineId } })).toBe(0);
  });
});
