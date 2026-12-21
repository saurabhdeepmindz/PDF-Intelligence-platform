/**
 * @file    in-memory-structure-profiles.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * An in-memory store of document type profiles for tests.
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


import type { NewStructureProfile, StructureProfileRow, StructureProfilesRepository } from '../repositories/structure-profiles';

export class InMemoryStructureProfiles implements StructureProfilesRepository {
  rows: StructureProfileRow[] = [];
  async save(row: NewStructureProfile): Promise<StructureProfileRow> {
    const version = this.rows.filter((r) => r.tenantId === row.tenantId && r.code === row.code).length + 1;
    const saved = { ...row, version, createdAt: new Date() };
    this.rows.push(saved);
    return saved;
  }
  async latest(tenantId: string, code: string): Promise<StructureProfileRow | undefined> {
    return [...this.rows].reverse().find((r) => r.tenantId === tenantId && r.code === code);
  }
  async find(tenantId: string, code: string, version: number): Promise<StructureProfileRow | undefined> {
    return this.rows.find((r) => r.tenantId === tenantId && r.code === code && r.version === version);
  }
  async list(tenantId: string): Promise<StructureProfileRow[]> {
    const codes = [...new Set(this.rows.filter((r) => r.tenantId === tenantId).map((r) => r.code))].sort();
    return (await Promise.all(codes.map((c) => this.latest(tenantId, c)))).filter((r): r is StructureProfileRow => !!r);
  }
}
