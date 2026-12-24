/**
 * @file    contract.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The contract of the store of templates. In plain words: what is kept for a template and how it is read; every read carries the tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/repositories/document-templates/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-03
 */


import type { TemplateKind } from '../../generation/template/template-model';

export interface TemplateRow {
  id: string; tenantId: string; name: string; kind: TemplateKind; body: string; placeholders: string[];
  description?: string; createdBy: string; createdAt: Date;
}
export interface TemplatesRepository {
  /** Keep a new template; a name already used by this tenant is refused as VALIDATION_FAILED on the field name. */
  save(row: TemplateRow): Promise<TemplateRow>;
  /** The template of this tenant, or nothing (also for another tenant's identifier or text that is no identifier). */
  find(tenantId: string, id: string): Promise<TemplateRow | undefined>;
  findByName(tenantId: string, name: string): Promise<TemplateRow | undefined>;
  /** The templates of this tenant by name (at most 200). */
  list(tenantId: string): Promise<TemplateRow[]>;
}
