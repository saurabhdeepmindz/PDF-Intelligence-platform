/**
 * @file    database.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * The store of lessons in PostgreSQL. In plain words: every read and change is filtered by the tenant, so a lesson of one tenant is never seen or used by another.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-STR01-011
 * @ac       AC-STR-41, AC-STR-42, AC-STR-43, AC-STR-44
 * @contract none
 * @subtask  ST-STR01-011-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { NewStructureLesson, StructureLessonRow, StructureLessonsRepository } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Data = { id: string; tenantId: string; docType: string; key: string; verdict: string; level: number; times: number; createdBy: string; createdAt: Date; updatedAt: Date };
const rowOf = (r: Data): StructureLessonRow => ({ id: r.id, tenantId: r.tenantId, docType: r.docType, key: r.key, verdict: r.verdict as 'heading' | 'content', level: r.level, times: r.times, createdBy: r.createdBy, createdAt: r.createdAt, updatedAt: r.updatedAt });

export class PrismaStructureLessonsRepository implements StructureLessonsRepository {
  constructor(private readonly db: PrismaClient) {}

  async learn(row: NewStructureLesson): Promise<StructureLessonRow> {
    return rowOf(await this.db.structureLesson.upsert({
      where: { tenantId_docType_key: { tenantId: row.tenantId, docType: row.docType, key: row.key } },
      update: { verdict: row.verdict, level: row.level, times: { increment: 1 }, updatedAt: new Date() },
      create: row,
    }));
  }

  async list(tenantId: string): Promise<StructureLessonRow[]> {
    return (await this.db.structureLesson.findMany({ where: { tenantId }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] })).map(rowOf);
  }

  async forDocType(tenantId: string, docType: string | null): Promise<StructureLessonRow[]> {
    return (await this.db.structureLesson.findMany({ where: { tenantId, docType: { in: docType ? ['', docType] : [''] } }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] })).map(rowOf);
  }

  async remove(tenantId: string, id: string): Promise<boolean> {
    if (!UUID.test(id)) return false;
    return (await this.db.structureLesson.deleteMany({ where: { id, tenantId } })).count > 0;
  }

  async removeAll(tenantId: string): Promise<number> {
    return (await this.db.structureLesson.deleteMany({ where: { tenantId } })).count;
  }
}
