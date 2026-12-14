/**
 * @file    database.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The database side of the AI provider records. In plain words: the only code that touches PostgreSQL for providers; no key is ever stored here.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/multi-provider-support/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-004
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01 to AC-SEC-PADM-10-05
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @subtask  ST-AIG01-004-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { ProviderAdapter, ProviderKind } from '../../ai-provider-rules';
import type { AiProviderRecord, MultiProviderSupportRepository, ProviderChange, ProviderHealth, ProviderPage, ProviderTx, ProviderToCreate } from './contract';

interface Handle extends ProviderTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['aiProvider']['findUniqueOrThrow']>>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * PrismaMultiProviderSupportRepository
 * In plain words: provider records; the key itself is never here, only its reference.
 *
 * @story    US-AIG01-004
 * @subtask  ST-AIG01-004-BE-03
 */
export class PrismaMultiProviderSupportRepository implements MultiProviderSupportRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: ProviderTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'provider-tx', client } as Handle));
  }

  async find(id: string, tx?: ProviderTx): Promise<AiProviderRecord | undefined> {
    const row = await (tx ? (tx as Handle).client : this.db).aiProvider.findUnique({ where: { id } });
    return row ? this.toRecord(row) : undefined;
  }

  async nameTaken(name: string, exceptId: string | undefined, tx: ProviderTx): Promise<boolean> {
    const hit = await (tx as Handle).client.aiProvider.findFirst({ where: { name: { equals: name, mode: 'insensitive' }, ...(exceptId ? { NOT: { id: exceptId } } : {}) }, select: { id: true } });
    return hit !== null;
  }

  async count(tx: ProviderTx): Promise<number> { return (tx as Handle).client.aiProvider.count(); }

  async list(o: { limit: number; cursor?: string }): Promise<ProviderPage> {
    let after: string | undefined;
    if (o.cursor) { after = Buffer.from(o.cursor, 'base64url').toString('utf8'); if (!UUID.test(after)) throw new Error('CURSOR_INVALID'); }
    const rows = await this.db.aiProvider.findMany({ orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take: o.limit + 1, ...(after ? { cursor: { id: after }, skip: 1 } : {}) });
    const items = rows.slice(0, o.limit).map((r) => this.toRecord(r));
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async create(tx: ProviderTx, i: ProviderToCreate): Promise<AiProviderRecord> {
    return this.toRecord(await (tx as Handle).client.aiProvider.create({ data: { name: i.name, kind: i.kind, adapter: i.adapter, baseUrl: i.baseUrl ?? null, keyRef: i.keyRef ?? null, enabled: i.enabled, createdBy: i.actorId, updatedBy: i.actorId } }));
  }

  async update(tx: ProviderTx, id: string, c: ProviderChange): Promise<AiProviderRecord> {
    const hit = await (tx as Handle).client.aiProvider.updateMany({ where: { id }, data: { ...(c.name !== undefined ? { name: c.name } : {}), ...(c.baseUrl !== undefined ? { baseUrl: c.baseUrl } : {}), ...(c.keyRef !== undefined ? { keyRef: c.keyRef } : {}), ...(c.enabled !== undefined ? { enabled: c.enabled } : {}), updatedBy: c.actorId, updatedAt: new Date() } });
    if (hit.count === 0) throw new Error('PROVIDER_NOT_FOUND');
    return this.toRecord(await (tx as Handle).client.aiProvider.findUniqueOrThrow({ where: { id } }));
  }

  async remove(tx: ProviderTx, id: string): Promise<void> {
    if ((await (tx as Handle).client.aiProvider.deleteMany({ where: { id } })).count === 0) throw new Error('PROVIDER_NOT_FOUND');
  }

  async setHealth(id: string, health: ProviderHealth, at: Date): Promise<AiProviderRecord> {
    const hit = await this.db.aiProvider.updateMany({ where: { id }, data: { health, healthCheckedAt: at } });
    if (hit.count === 0) throw new Error('PROVIDER_NOT_FOUND');
    return this.toRecord(await this.db.aiProvider.findUniqueOrThrow({ where: { id } }));
  }

  private toRecord(r: Row): AiProviderRecord {
    return { id: r.id, name: r.name, kind: r.kind as ProviderKind, adapter: r.adapter as ProviderAdapter, baseUrl: r.baseUrl ?? undefined, keyRef: r.keyRef ?? undefined, enabled: r.enabled, health: (r.health ?? undefined) as ProviderHealth | undefined, healthCheckedAt: r.healthCheckedAt ?? undefined, createdAt: r.createdAt, updatedAt: r.updatedAt };
  }
}
