/**
 * @file    database.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The store of built structures in PostgreSQL. In plain words: each build gets the next number in one serialisable step, so two builds at the same time never share a number.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-009
 * @ac       AC-STR-33, AC-STR-34, AC-STR-35, AC-STR-36
 * @contract API-CNT-07
 * @subtask  ST-STR01-009-BE-03
 */


import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { Scope } from '../../structuring/regeneration';
import type { NewStructureVersion, StructureResult, StructureVersionRow, StructureVersionsRepository } from './contract';

type Data = { tenantId: string; documentId: string; docVersion: number; number: number; scope: Prisma.JsonValue; profile: string | null; model: string; requestedBy: string; operationId: string; result: Prisma.JsonValue; createdAt: Date };
const rowOf = (r: Data): StructureVersionRow => ({ tenantId: r.tenantId, documentId: r.documentId, docVersion: r.docVersion, number: r.number, scope: r.scope as unknown as Scope, profile: r.profile, model: r.model, requestedBy: r.requestedBy, operationId: r.operationId, result: r.result as unknown as StructureResult, createdAt: r.createdAt });

export class PrismaStructureVersionsRepository implements StructureVersionsRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(row: NewStructureVersion): Promise<StructureVersionRow> {
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await this.db.$transaction(async (tx) => {
          const last = await tx.structureVersion.aggregate({ where: { documentId: row.documentId, docVersion: row.docVersion }, _max: { number: true } });
          return rowOf(await tx.structureVersion.create({ data: { tenantId: row.tenantId, documentId: row.documentId, docVersion: row.docVersion, number: (last._max.number ?? 0) + 1, scope: row.scope as unknown as Prisma.InputJsonValue, profile: row.profile, model: row.model, requestedBy: row.requestedBy, operationId: row.operationId, result: row.result as unknown as Prisma.InputJsonValue } }));
        }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
      } catch (e) {
        if (attempt < 4 && e instanceof Prisma.PrismaClientKnownRequestError && (e.code === 'P2034' || e.code === 'P2002')) continue;
        throw e;
      }
    }
  }

  async latest(tenantId: string, documentId: string, docVersion: number): Promise<StructureVersionRow | undefined> {
    const r = await this.db.structureVersion.findFirst({ where: { tenantId, documentId, docVersion }, orderBy: { number: 'desc' } });
    return r ? rowOf(r) : undefined;
  }

  async find(tenantId: string, documentId: string, docVersion: number, number: number): Promise<StructureVersionRow | undefined> {
    const r = await this.db.structureVersion.findFirst({ where: { tenantId, documentId, docVersion, number } });
    return r ? rowOf(r) : undefined;
  }
}
