/**
 * @file    database.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The store of document type profiles in PostgreSQL. In plain words: each change gets the next version in one serialisable step.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-010
 * @ac       AC-STR-37, AC-STR-38, AC-STR-39, AC-STR-40
 * @contract none
 * @subtask  ST-STR01-010-BE-03
 */


import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { ProfileDefinition } from '../../structuring/type-profile';
import type { NewStructureProfile, StructureProfileRow, StructureProfilesRepository } from './contract';

type Data = { tenantId: string; code: string; version: number; name: string; docType: string; definition: Prisma.JsonValue; createdBy: string; createdAt: Date };
const rowOf = (r: Data): StructureProfileRow => ({ tenantId: r.tenantId, code: r.code, version: r.version, name: r.name, docType: r.docType, definition: r.definition as unknown as ProfileDefinition, createdBy: r.createdBy, createdAt: r.createdAt });

export class PrismaStructureProfilesRepository implements StructureProfilesRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(row: NewStructureProfile): Promise<StructureProfileRow> {
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await this.db.$transaction(async (tx) => {
          const last = await tx.structureProfile.aggregate({ where: { tenantId: row.tenantId, code: row.code }, _max: { version: true } });
          return rowOf(await tx.structureProfile.create({ data: { tenantId: row.tenantId, code: row.code, version: (last._max.version ?? 0) + 1, name: row.name, docType: row.docType, definition: row.definition as unknown as Prisma.InputJsonValue, createdBy: row.createdBy } }));
        }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
      } catch (e) {
        if (attempt < 4 && e instanceof Prisma.PrismaClientKnownRequestError && (e.code === 'P2034' || e.code === 'P2002')) continue;
        throw e;
      }
    }
  }

  async latest(tenantId: string, code: string): Promise<StructureProfileRow | undefined> {
    const r = await this.db.structureProfile.findFirst({ where: { tenantId, code }, orderBy: { version: 'desc' } });
    return r ? rowOf(r) : undefined;
  }

  async find(tenantId: string, code: string, version: number): Promise<StructureProfileRow | undefined> {
    const r = await this.db.structureProfile.findFirst({ where: { tenantId, code, version } });
    return r ? rowOf(r) : undefined;
  }

  async list(tenantId: string): Promise<StructureProfileRow[]> {
    const rows = await this.db.structureProfile.findMany({ where: { tenantId }, orderBy: [{ code: 'asc' }, { version: 'desc' }] });
    return rows.filter((r, i) => i === 0 || rows[i - 1].code !== r.code).map(rowOf);
  }
}
