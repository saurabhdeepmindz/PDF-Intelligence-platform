/**
 * @file    database.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/repositories/tenant-onboarding/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-03
 */

import { Prisma, PrismaClient } from '@pdf/db';
import type { ListOptions, TenantOnboardingRepository, TenantPage, TenantRecord, TenantToSave, TenantTx } from './contract';

type Row = Awaited<ReturnType<PrismaClient['tenant']['findUniqueOrThrow']>>;
interface Handle extends TenantTx { client: Prisma.TransactionClient }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * PrismaTenantOnboardingRepository
 * The only code that touches PostgreSQL for these records.
 * In plain words: this reads and saves the records and nothing else does. Every query goes through the database client with
 * bound values, so a hostile text is stored as plain text (AC-SEC-PADM-04-03).
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-004; workflows W22, W23; frd FR-152.1, FR-152.2, FR-152.3, FR-152.4; contracts none
 * @story    US-TEN01-004
 * @subtask  ST-TEN01-004-BE-03
 * @contract API-TEN-02
 * @ac       AC-TEN-01, AC-TEN-02, AC-SEC-PADM-04-03
 */
export class PrismaTenantOnboardingRepository implements TenantOnboardingRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: TenantTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'tenant-tx', client } as Handle));
  }

  async find(id: string, tx?: TenantTx): Promise<TenantRecord | undefined> {
    const client = tx ? (tx as Handle).client : this.db;
    const row = await client.tenant.findUnique({ where: { id } });
    return row ? this.toRecord(row) : undefined;
  }

  async list(options: ListOptions): Promise<TenantPage> {
    const after = this.cursorToId(options.cursor);
    const rows = await this.db.tenant.findMany({
      where: options.onlyId ? { id: options.onlyId } : undefined,
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: options.limit + 1,
      ...(after ? { cursor: { id: after }, skip: 1 } : {}),
    });
    const items = rows.slice(0, options.limit).map((r) => this.toRecord(r));
    const more = rows.length > options.limit;
    return { items, nextCursor: more ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async save(tx: TenantTx, input: TenantToSave): Promise<TenantRecord> {
    const client = (tx as Handle).client;
    try {
      const { id, actorId, ...fields } = input;
      if (!id) {
        const row = await client.tenant.create({ data: { ...(fields as Required<Pick<TenantToSave, 'name' | 'shortCode' | 'status' | 'isolationTier' | 'region' | 'planId'>>), createdBy: actorId, updatedBy: actorId } });
        return this.toRecord(row);
      }
      const row = await client.tenant.update({ where: { id }, data: { ...fields, previousStatus: fields.previousStatus, updatedBy: actorId, updatedAt: new Date() } });
      return this.toRecord(row);
    } catch (e) {
      throw this.named(e);
    }
  }

  async remove(tx: TenantTx, id: string, actorId: string): Promise<TenantRecord> {
    return this.save(tx, { id, status: 'removed', actorId });
  }

  private cursorToId(cursor: string | undefined): string | undefined {
    if (!cursor) return undefined;
    const id = Buffer.from(cursor, 'base64url').toString('utf8');
    if (!UUID.test(id)) throw new Error('CURSOR_INVALID');
    return id;
  }

  /** Turn a database refusal into one of the named errors of the contract file; anything else passes on unchanged. */
  private named(e: unknown): unknown {
    if (!(e instanceof Prisma.PrismaClientKnownRequestError)) return e;
    if (e.code === 'P2002') {
      const target = String((e.meta as { target?: unknown } | undefined)?.target ?? '');
      return new Error(target.includes('short_code') ? 'TENANT_SHORT_CODE_TAKEN' : 'TENANT_NAME_TAKEN');
    }
    if (e.code === 'P2003') return new Error('PLAN_NOT_FOUND');
    if (e.code === 'P2025') return new Error('TENANT_NOT_FOUND');
    return e;
  }

  private toRecord(r: Row): TenantRecord {
    return {
      id: r.id, name: r.name, shortCode: r.shortCode, status: r.status as TenantRecord['status'], isolationTier: r.isolationTier as TenantRecord['isolationTier'],
      region: r.region, planId: r.planId, previousStatus: (r.previousStatus ?? undefined) as TenantRecord['previousStatus'],
      deletionRequestedAt: r.deletionRequestedAt ?? undefined, deletionDueAt: r.deletionDueAt ?? undefined,
      createdAt: r.createdAt, createdBy: r.createdBy, updatedAt: r.updatedAt, updatedBy: r.updatedBy,
    };
  }
}
