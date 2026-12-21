/**
 * @file    in-memory-structure-lessons.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * An in-memory store of lessons for tests.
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


import type { NewStructureLesson, StructureLessonRow, StructureLessonsRepository } from '../repositories/structure-lessons';

export class InMemoryStructureLessons implements StructureLessonsRepository {
  rows: StructureLessonRow[] = [];
  private n = 0;
  async learn(row: NewStructureLesson): Promise<StructureLessonRow> {
    const known = this.rows.find((r) => r.tenantId === row.tenantId && r.docType === row.docType && r.key === row.key);
    if (known) { Object.assign(known, { verdict: row.verdict, level: row.level, times: known.times + 1, updatedAt: new Date() }); return known; }
    this.n += 1;
    const saved = { id: `00000000-0000-4000-8000-${String(this.n).padStart(12, '0')}`, ...row, times: 1, createdAt: new Date(), updatedAt: new Date() };
    this.rows.push(saved);
    return saved;
  }
  async list(tenantId: string): Promise<StructureLessonRow[]> { return this.rows.filter((r) => r.tenantId === tenantId); }
  async forDocType(tenantId: string, docType: string | null): Promise<StructureLessonRow[]> { return this.rows.filter((r) => r.tenantId === tenantId && (r.docType === '' || r.docType === docType)); }
  async remove(tenantId: string, id: string): Promise<boolean> {
    const i = this.rows.findIndex((r) => r.id === id && r.tenantId === tenantId);
    if (i < 0) return false;
    this.rows.splice(i, 1);
    return true;
  }
  async removeAll(tenantId: string): Promise<number> {
    const n = this.rows.filter((r) => r.tenantId === tenantId).length;
    this.rows = this.rows.filter((r) => r.tenantId !== tenantId);
    return n;
  }
}
