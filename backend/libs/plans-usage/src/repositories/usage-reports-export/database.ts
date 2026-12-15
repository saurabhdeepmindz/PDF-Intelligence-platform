/**
 * @file    database.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Database implementation of the statement records. In plain words: a statement is written once; the database refuses to change one; adjustments are added next to it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/usage-reports-export/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-007
 * @ac       AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-07, API-USG-08
 * @subtask  ST-USG01-007-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { AdjustmentLine, StatementLine } from '../../statement-rules';
import type { AdjustmentRecord, StatementPage, StatementRecord, StatementsTx, UsageReportsExportRepository } from './contract';

interface Handle extends StatementsTx { client: Prisma.TransactionClient }
type StatementRow = Prisma.UsageStatementGetPayload<{ include: { adjustments: true } }>;
type AdjustmentRow = Prisma.UsageAdjustmentGetPayload<object>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * PrismaUsageReportsExportRepository
 * In plain words: a second statement for the same tenant and month is skipped, not merged; no row is ever updated.
 *
 * @story    US-USG01-007
 * @subtask  ST-USG01-007-BE-03
 */
export class PrismaUsageReportsExportRepository implements UsageReportsExportRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: StatementsTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'statements-tx', client } as Handle));
  }
  private on(tx?: StatementsTx): Prisma.TransactionClient | PrismaClient { return tx ? (tx as Handle).client : this.db; }

  async issue(tx: StatementsTx, s: { tenantId: string; period: string; lines: StatementLine[]; actorId: string }): Promise<StatementRecord | undefined> {
    const client = (tx as Handle).client;
    const made = await client.usageStatement.createMany({ data: [{ tenantId: s.tenantId, period: s.period, lines: s.lines as unknown as object, issuedBy: s.actorId }], skipDuplicates: true });
    if (made.count === 0) return undefined;
    return this.toRecord(await client.usageStatement.findUniqueOrThrow({ where: { tenantId_period: { tenantId: s.tenantId, period: s.period } }, include: { adjustments: true } }));
  }

  async find(id: string, tx?: StatementsTx): Promise<StatementRecord | undefined> {
    const row = await this.on(tx).usageStatement.findUnique({ where: { id }, include: { adjustments: { orderBy: { issuedAt: 'asc' } } } });
    return row ? this.toRecord(row) : undefined;
  }

  async addAdjustment(tx: StatementsTx, a: { statementId: string; lines: AdjustmentLine[]; reason: string; actorId: string }): Promise<AdjustmentRecord> {
    return this.toAdjustment(await (tx as Handle).client.usageAdjustment.create({ data: { statementId: a.statementId, lines: a.lines as unknown as object, reason: a.reason, issuedBy: a.actorId } }));
  }

  async list(o: { tenantId?: string; period?: string; limit: number; cursor?: string }): Promise<StatementPage> {
    let after: string | undefined;
    if (o.cursor) { after = Buffer.from(o.cursor, 'base64url').toString('utf8'); if (!UUID.test(after)) throw new Error('CURSOR_INVALID'); }
    const rows = await this.db.usageStatement.findMany({
      where: { ...(o.tenantId ? { tenantId: o.tenantId } : {}), ...(o.period ? { period: o.period } : {}) },
      include: { adjustments: { orderBy: { issuedAt: 'asc' } } }, orderBy: [{ period: 'desc' }, { tenantId: 'asc' }, { id: 'asc' }], take: o.limit + 1, ...(after ? { cursor: { id: after }, skip: 1 } : {}),
    });
    const items = rows.slice(0, o.limit).map((r) => this.toRecord(r));
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async forExport(o: { tenantId?: string; period: string }): Promise<StatementRecord[]> {
    const rows = await this.db.usageStatement.findMany({ where: { period: o.period, ...(o.tenantId ? { tenantId: o.tenantId } : {}) }, include: { adjustments: { orderBy: { issuedAt: 'asc' } } }, orderBy: { tenantId: 'asc' } });
    return rows.map((r) => this.toRecord(r));
  }

  async tenantExists(tenantId: string): Promise<boolean> {
    return (await this.db.tenant.count({ where: { id: tenantId } })) > 0;
  }

  private toAdjustment(r: AdjustmentRow): AdjustmentRecord {
    return { id: r.id, statementId: r.statementId, lines: r.lines as unknown as AdjustmentLine[], reason: r.reason, issuedAt: r.issuedAt };
  }
  private toRecord(r: StatementRow): StatementRecord {
    return { id: r.id, tenantId: r.tenantId, period: r.period, lines: r.lines as unknown as StatementLine[], issuedAt: r.issuedAt, adjustments: r.adjustments.map((a) => this.toAdjustment(a)) };
  }
}
