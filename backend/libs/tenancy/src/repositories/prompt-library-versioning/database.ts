/**
 * @file    database.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The database side of the prompt records. In plain words: the only code that touches PostgreSQL for prompts.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/prompt-library-versioning/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-007
 * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @subtask  ST-AIG01-007-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { PromptState } from '../../prompt-rules';
import { slotOf } from '../../prompt-rules';
import type { PromptLibraryVersioningRepository, PromptListOptions, PromptPage, PromptRecord, PromptToCreate, PromptTx } from './contract';

interface Handle extends PromptTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['prompt']['findUniqueOrThrow']>>;

/**
 * PrismaPromptLibraryVersioningRepository
 * In plain words: every change is a new row; at most one version per slot and scope is active, and the database itself guards that.
 *
 * @story    US-AIG01-007
 * @subtask  ST-AIG01-007-BE-03
 */
export class PrismaPromptLibraryVersioningRepository implements PromptLibraryVersioningRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: PromptTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'prompt-tx', client } as Handle));
  }

  private on(tx?: PromptTx): Prisma.TransactionClient | PrismaClient { return tx ? (tx as Handle).client : this.db; }

  async find(id: string, tx?: PromptTx): Promise<PromptRecord | undefined> {
    const row = await this.on(tx).prompt.findUnique({ where: { id } });
    return row ? this.toRecord(row) : undefined;
  }

  async findActive(scopeKey: string, slot: string): Promise<PromptRecord | undefined> {
    const row = await this.db.prompt.findUnique({ where: { activeSlot: `${scopeKey}|${slot}` } });
    return row ? this.toRecord(row) : undefined;
  }

  count(scopeKey: string, tx?: PromptTx): Promise<number> { return this.on(tx).prompt.count({ where: { scopeKey } }); }

  async list(o: PromptListOptions): Promise<PromptPage> {
    const where: Prisma.PromptWhereInput = {
      OR: o.scopes.map((s) => ({ scopeKey: s.scopeKey, ...(s.onlyActive ? { state: 'active' } : {}) })),
      ...(o.task ? { task: o.task } : {}), ...(o.documentType ? { documentType: o.documentType } : {}), ...(o.state ? { state: o.state } : {}),
    };
    const after = o.cursor ? Buffer.from(o.cursor, 'base64url').toString('utf8') : undefined;
    const rows = await this.db.prompt.findMany({ where: { AND: [where, after ? { id: { gt: after } } : {}] }, orderBy: { id: 'asc' }, take: o.limit + 1 });
    const items = rows.slice(0, o.limit).map((r) => this.toRecord(r));
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async create(tx: PromptTx, i: PromptToCreate): Promise<PromptRecord> {
    const client = (tx as Handle).client;
    const slot = slotOf(i.task, i.documentType);
    const top = await client.prompt.aggregate({ where: { scopeKey: i.scopeKey, slot }, _max: { version: true } });
    const row = await client.prompt.create({ data: { scopeKey: i.scopeKey, tenantId: i.tenantId ?? null, task: i.task, documentType: i.documentType ?? null, slot, version: (top._max.version ?? 0) + 1, text: i.text, state: 'draft', createdBy: i.actorId } });
    return this.toRecord(row);
  }

  async activate(tx: PromptTx, id: string, actorId: string): Promise<PromptRecord> {
    const client = (tx as Handle).client;
    const target = await client.prompt.findUniqueOrThrow({ where: { id } });
    await client.prompt.updateMany({ where: { scopeKey: target.scopeKey, slot: target.slot, state: 'active' }, data: { state: 'retired', activeSlot: null } });
    const row = await client.prompt.update({ where: { id }, data: { state: 'active', activeSlot: `${target.scopeKey}|${target.slot}`, approvedBy: actorId, approvedAt: new Date() } });
    return this.toRecord(row);
  }

  private toRecord(r: Row): PromptRecord {
    return { id: r.id, scopeKey: r.scopeKey, tenantId: r.tenantId ?? undefined, task: r.task, documentType: r.documentType ?? undefined, slot: r.slot, version: r.version, text: r.text, state: r.state as PromptState, createdBy: r.createdBy, createdAt: r.createdAt, approvedBy: r.approvedBy ?? undefined, approvedAt: r.approvedAt ?? undefined };
  }
}
