/**
 * @file    database.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The database side of the store of templates. In plain words: the only code that reads and writes the table of templates; every query carries the tenant and uses parameters.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/repositories/document-templates/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { TemplateKind } from '../../generation/template/template-model';
import type { TemplateRow, TemplatesRepository } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Stored = { id: string; tenantId: string; name: string; kind: string; body: string; placeholders: string[]; description: string | null; createdBy: string; createdAt: Date };
const toRow = (r: Stored): TemplateRow => ({ id: r.id, tenantId: r.tenantId, name: r.name, kind: r.kind as TemplateKind, body: r.body, placeholders: r.placeholders, ...(r.description === null ? {} : { description: r.description }), createdBy: r.createdBy, createdAt: r.createdAt });

export class PrismaTemplatesRepository implements TemplatesRepository {
  constructor(private readonly db: PrismaClient) {}

  async save(row: TemplateRow): Promise<TemplateRow> {
    try {
      return toRow(await this.db.documentTemplate.create({ data: { ...row, description: row.description ?? null } }));
    } catch (e) {
      if ((e as { code?: string }).code === 'P2002') throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'name', problem: 'is already used by a template of this tenant' }] });
      throw e;
    }
  }

  async find(tenantId: string, id: string): Promise<TemplateRow | undefined> {
    if (!UUID.test(id)) return undefined;
    const r = await this.db.documentTemplate.findFirst({ where: { id, tenantId } });
    return r ? toRow(r) : undefined;
  }

  async findByName(tenantId: string, name: string): Promise<TemplateRow | undefined> {
    const r = await this.db.documentTemplate.findFirst({ where: { tenantId, name } });
    return r ? toRow(r) : undefined;
  }

  async list(tenantId: string): Promise<TemplateRow[]> {
    return (await this.db.documentTemplate.findMany({ where: { tenantId }, orderBy: [{ name: 'asc' }, { id: 'asc' }], take: 200 })).map(toRow);
  }
}
