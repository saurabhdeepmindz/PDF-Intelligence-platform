/**
 * @file    in-memory-templates.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * A store of templates in memory for tests. In plain words: the same behaviour as the database store, including the refusal of a name used twice.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/testing/in-memory-templates.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-05
 */


import type { TemplateRow, TemplatesRepository } from '../repositories/document-templates';

export class InMemoryTemplates implements TemplatesRepository {
  readonly rows: TemplateRow[] = [];
  async save(row: TemplateRow): Promise<TemplateRow> {
    if (this.rows.some((r) => r.tenantId === row.tenantId && r.name === row.name)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'name', problem: 'is already used by a template of this tenant' }] });
    this.rows.push({ ...row });
    return { ...row };
  }
  async find(tenantId: string, id: string): Promise<TemplateRow | undefined> { const r = this.rows.find((x) => x.id === id && x.tenantId === tenantId); return r ? { ...r } : undefined; }
  async findByName(tenantId: string, name: string): Promise<TemplateRow | undefined> { const r = this.rows.find((x) => x.name === name && x.tenantId === tenantId); return r ? { ...r } : undefined; }
  async list(tenantId: string): Promise<TemplateRow[]> { return this.rows.filter((r) => r.tenantId === tenantId).sort((a, b) => a.name.localeCompare(b.name)).map((r) => ({ ...r })); }
}
