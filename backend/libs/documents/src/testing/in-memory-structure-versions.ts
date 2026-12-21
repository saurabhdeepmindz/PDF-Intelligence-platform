/**
 * @file    in-memory-structure-versions.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * An in-memory store of built structures for tests.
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


import type { NewStructureVersion, StructureVersionRow, StructureVersionsRepository } from '../repositories/structure-versions';

export class InMemoryStructureVersions implements StructureVersionsRepository {
  rows: StructureVersionRow[] = [];
  async save(row: NewStructureVersion): Promise<StructureVersionRow> {
    const number = this.rows.filter((r) => r.documentId === row.documentId && r.docVersion === row.docVersion).length + 1;
    const saved = { ...row, number, createdAt: new Date() };
    this.rows.push(saved);
    return saved;
  }
  async latest(tenantId: string, documentId: string, docVersion: number): Promise<StructureVersionRow | undefined> {
    return [...this.rows].reverse().find((r) => r.tenantId === tenantId && r.documentId === documentId && r.docVersion === docVersion);
  }
  async find(tenantId: string, documentId: string, docVersion: number, number: number): Promise<StructureVersionRow | undefined> {
    return this.rows.find((r) => r.tenantId === tenantId && r.documentId === documentId && r.docVersion === docVersion && r.number === number);
  }
}
