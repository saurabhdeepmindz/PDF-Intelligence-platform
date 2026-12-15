/**
 * @file    database.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Database implementation of the plan records. In plain words: reads and writes the plans table; a code that is already used is refused by the database too.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/plans-entitlements/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-03
 */


import { randomUUID } from 'node:crypto';
import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { Limits, PlanSettings } from '../../plan-rules';
import type { PlanPage, PlanRecord, PlanToCreate, PlanUpdate, PlansEntitlementsRepository, PlansTx } from './contract';

interface Handle extends PlansTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['plan']['findUniqueOrThrow']>>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * PrismaPlansEntitlementsRepository
 * In plain words: plans are shared by all tenants; only counts of tenants are read from the tenants table.
 *
 * @story    US-USG01-006
 * @subtask  ST-USG01-006-BE-03
 */
export class PrismaPlansEntitlementsRepository implements PlansEntitlementsRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: PlansTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'plans-tx', client } as Handle));
  }
  private on(tx?: PlansTx): Prisma.TransactionClient | PrismaClient { return tx ? (tx as Handle).client : this.db; }

  async find(id: string, tx?: PlansTx): Promise<PlanRecord | undefined> {
    const row = await this.on(tx).plan.findUnique({ where: { id } });
    return row ? this.toRecord(row) : undefined;
  }

  async list(o: { limit: number; cursor?: string }): Promise<PlanPage> {
    let after: string | undefined;
    if (o.cursor) { after = Buffer.from(o.cursor, 'base64url').toString('utf8'); if (!UUID.test(after)) throw new Error('CURSOR_INVALID'); }
    const rows = await this.db.plan.findMany({ orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take: o.limit + 1, ...(after ? { cursor: { id: after }, skip: 1 } : {}) });
    const items = rows.slice(0, o.limit).map((r) => this.toRecord(r));
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async allActive(): Promise<PlanRecord[]> {
    return (await this.db.plan.findMany({ where: { status: 'active' }, orderBy: { code: 'asc' } })).map((r) => this.toRecord(r));
  }

  async codeTaken(code: string, tx?: PlansTx): Promise<boolean> {
    return (await this.on(tx).plan.count({ where: { code } })) > 0;
  }

  async count(tx?: PlansTx): Promise<number> {
    return this.on(tx).plan.count();
  }

  async create(tx: PlansTx, i: PlanToCreate): Promise<PlanRecord> {
    try {
      return this.toRecord(await (tx as Handle).client.plan.create({ data: { id: randomUUID(), code: i.code, name: i.name, features: i.features, limits: i.limits as object, updatedBy: i.actorId } }));
    } catch (e) {
      if ((e as { code?: string }).code === 'P2002') throw new Error('PLAN_CODE_TAKEN');
      throw e;
    }
  }

  async update(tx: PlansTx, id: string, c: PlanUpdate): Promise<PlanRecord | undefined> {
    const client = (tx as Handle).client;
    if (!(await client.plan.findUnique({ where: { id }, select: { id: true } }))) return undefined;
    const data: Prisma.PlanUpdateInput = { updatedBy: c.actorId, updatedAt: new Date() };
    if (c.name !== undefined) data.name = c.name;
    if (c.features !== undefined) data.features = c.features;
    if (c.limits !== undefined) data.limits = c.limits as object;
    if (c.status !== undefined) data.status = c.status;
    if (c.pending !== undefined) data.pending = c.pending === null ? Prisma.DbNull : (c.pending as object);
    if (c.pendingFrom !== undefined) data.pendingFrom = c.pendingFrom;
    return this.toRecord(await client.plan.update({ where: { id }, data }));
  }

  async tenantCounts(planIds: string[]): Promise<Record<string, number>> {
    const rows = await this.db.tenant.groupBy({ by: ['planId'], where: { planId: { in: planIds } }, _count: { _all: true } });
    return Object.fromEntries(rows.map((r) => [r.planId, r._count._all]));
  }

  async planOf(tenantId: string): Promise<string | undefined> {
    return (await this.db.tenant.findUnique({ where: { id: tenantId }, select: { planId: true } }))?.planId;
  }

  private toRecord(r: Row): PlanRecord {
    return { id: r.id, code: r.code, name: r.name, features: r.features as string[], limits: r.limits as Limits, status: r.status, pending: (r.pending ?? undefined) as Partial<PlanSettings> | undefined, pendingFrom: r.pendingFrom ?? undefined, createdAt: r.createdAt, updatedAt: r.updatedAt };
  }
}
