/**
 * @file    database.ts
 * @module  EPIC-OPS-01 PDF core operations
 *
 * @description
 * The database side of the requests to change documents (the only code here that touches PostgreSQL).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-OPS01-001
 * @ac       AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04
 * @contract none
 * @subtask  ST-OPS01-001-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { DocumentOperationsRepository, NewOperation, OperationKind, OperationRow } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Data = { id: string; tenantId: string; kind: string; sourceIds: string[]; params: unknown; state: string; resultIds: string[]; requestedBy: string; createdAt: Date };
const row = (r: Data): OperationRow => ({ id: r.id, tenantId: r.tenantId, kind: r.kind as OperationKind, sourceIds: r.sourceIds, params: (r.params ?? {}) as Record<string, unknown>, state: r.state as OperationRow['state'], resultIds: r.resultIds, requestedBy: r.requestedBy, createdAt: r.createdAt });

export class PrismaDocumentOperationsRepository implements DocumentOperationsRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(o: NewOperation): Promise<OperationRow> {
    return row(await this.db.documentOperation.create({ data: { ...o, params: o.params as Prisma.InputJsonValue } }));
  }

  async find(tenantId: string, id: string): Promise<OperationRow | undefined> {
    if (!UUID.test(id)) return undefined;
    const r = await this.db.documentOperation.findFirst({ where: { id, tenantId } });
    return r ? row(r) : undefined;
  }

  async settle(tenantId: string, id: string, state: OperationRow['state'], resultIds: string[] = []): Promise<OperationRow | undefined> {
    if (!UUID.test(id)) return undefined;
    const done = await this.db.documentOperation.updateMany({ where: { id, tenantId }, data: { state, resultIds } });
    return done.count ? this.find(tenantId, id) : undefined;
  }

  async findRender(tenantId: string, sourceId: string, key: string): Promise<OperationRow | undefined> {
    if (!UUID.test(sourceId)) return undefined;
    const r = await this.db.documentOperation.findFirst({ where: { tenantId, kind: 'render', sourceIds: { has: sourceId }, state: { notIn: ['failed', 'cancelled'] }, params: { path: ['render_key'], equals: key } }, orderBy: { createdAt: 'desc' } });
    return r ? row(r) : undefined;
  }
}
