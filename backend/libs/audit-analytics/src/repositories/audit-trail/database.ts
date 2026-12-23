/**
 * @file    database.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Database implementation of the audit trail. In plain words: a line is only added; the database refuses to change or delete one; a clash on the chain is reported so the writer tries again.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/libs/audit-analytics/src/repositories/audit-trail/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AUD01-004
 * @ac       AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03, AC-SEC-PADM-18-04, AC-SEC-PADM-18-05, AC-SEC-TADM-18-01, AC-SEC-TADM-18-02, AC-SEC-TADM-18-03, AC-SEC-TADM-18-04, AC-SEC-TADM-18-05
 * @contract API-AUD-01, API-AUD-02
 * @subtask  ST-AUD01-004-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { AuditFilter } from '../../audit-trail-rules';
import type { AuditRecord } from '../../services/audit-writer.service';
import type { AuditEventPage, AuditTrailRepository, StoredAuditEvent } from './contract';

type Row = Prisma.AuditEventGetPayload<object>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CURSOR = /^(\d{1,16}):([0-9a-f-]{36})$/;

/**
 * PrismaAuditTrailRepository
 * In plain words: lines of one tenant form a chain (each names the hash before it); two writers cannot both extend the same link.
 *
 * @story    US-AUD01-004
 * @subtask  ST-AUD01-004-BE-03
 */
export class PrismaAuditTrailRepository implements AuditTrailRepository {
  constructor(private readonly db: PrismaClient) {}

  async tail(tenantId: string): Promise<string | undefined> {
    // The head of the chain is the entry that no other entry names as its predecessor. Time alone cannot be used: two entries written in the same millisecond, or one that took its time before another but was stored after it, would put a wrong entry at the end and stop every later write of the tenant. The head is always among the latest few entries.
    const latest = await this.db.auditEvent.findMany({ where: { tenantId }, orderBy: [{ at: 'desc' }, { id: 'desc' }], take: 50, select: { hash: true, prevHash: true } });
    const named = new Set(latest.map((r) => r.prevHash));
    return (latest.find((r) => !named.has(r.hash)) ?? latest[0])?.hash;
  }

  async append(r: AuditRecord, expectedPrevHash: string | undefined): Promise<boolean> {
    if ((await this.tail(r.tenantId)) !== expectedPrevHash) return false;
    try {
      await this.db.auditEvent.create({ data: { tenantId: r.tenantId, actorId: r.actorId, action: r.action, result: r.result, targetId: r.targetId ?? null, detail: (r.detail ?? undefined) as Prisma.InputJsonValue | undefined, at: BigInt(r.at), retainUntil: BigInt(r.retainUntil), prevHash: r.prevHash, hash: r.hash } });
      return true;
    } catch (e) {
      if ((e as { code?: string }).code === 'P2002') return false;
      throw e;
    }
  }

  async countRecentFailures(tenantId: string, actorId: string, sinceMs: number): Promise<number> {
    return this.db.auditEvent.count({ where: { tenantId, actorId, result: { not: 'success' }, at: { gte: BigInt(sinceMs) } } });
  }

  async search(f: AuditFilter & { limit: number; cursor?: string }): Promise<AuditEventPage> {
    const where = this.where(f);
    if (f.cursor) {
      const m = CURSOR.exec(Buffer.from(f.cursor, 'base64url').toString('utf8'));
      if (!m || !UUID.test(m[2])) throw new Error('CURSOR_INVALID');
      const at = BigInt(m[1]);
      where.AND = [{ OR: [{ at: { lt: at } }, { at, id: { lt: m[2] } }] }];
    }
    const rows = await this.db.auditEvent.findMany({ where, orderBy: [{ at: 'desc' }, { id: 'desc' }], take: f.limit + 1 });
    const items = rows.slice(0, f.limit).map((r) => this.toEvent(r));
    const last = items[items.length - 1];
    return { items, nextCursor: rows.length > f.limit ? Buffer.from(`${last.at}:${last.id}`).toString('base64url') : undefined };
  }

  async forExport(f: AuditFilter, max: number): Promise<StoredAuditEvent[]> {
    const rows = await this.db.auditEvent.findMany({ where: this.where(f), orderBy: [{ at: 'asc' }, { id: 'asc' }], take: max });
    return rows.map((r) => this.toEvent(r));
  }

  async tenantExists(tenantId: string): Promise<boolean> {
    return (await this.db.tenant.count({ where: { id: tenantId } })) > 0;
  }

  private where(f: AuditFilter): Prisma.AuditEventWhereInput {
    const at: { gte?: bigint; lte?: bigint } = {};
    if (f.fromMs !== undefined) at.gte = BigInt(f.fromMs);
    if (f.toMs !== undefined) at.lte = BigInt(f.toMs);
    return {
      ...(f.tenantId ? { tenantId: f.tenantId } : {}), ...(f.actorId ? { actorId: f.actorId } : {}), ...(f.action ? { action: { startsWith: f.action } } : {}),
      ...(f.result ? { result: f.result } : {}), ...(f.targetId ? { targetId: f.targetId } : {}), ...(Object.keys(at).length ? { at } : {}),
    };
  }

  private toEvent(r: Row): StoredAuditEvent {
    return { id: r.id, tenantId: r.tenantId, actorId: r.actorId, action: r.action, result: r.result as AuditRecord['result'], targetId: r.targetId ?? undefined, detail: (r.detail ?? undefined) as Record<string, unknown> | undefined, at: Number(r.at), retainUntil: Number(r.retainUntil), prevHash: r.prevHash, hash: r.hash };
  }
}
