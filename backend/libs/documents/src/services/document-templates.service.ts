/**
 * @file    document-templates.service.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The business rules of the templates of a tenant. In plain words: a caller makes a template (text with named blanks) and lists the templates of its own tenant; no other tenant sees them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/services/document-templates.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-02
 */


import { randomUUID } from 'crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { placeholders, templateRequest } from '../generation/template/template-model';
import type { TemplateRow, TemplatesRepository } from '../repositories/document-templates';

export const TEMPLATE_ROLES: ReadonlySet<string> = new Set(['A1', 'A2', 'A4']);

/**
 * DocumentTemplatesService
 * Holds the business rules of the templates.
 * In plain words: makes a template of the caller's own tenant (a name is used once per tenant) and lists only the templates of that tenant; the audit trail records numbers, never the text.
 *
 * @rtm      epic EPIC-GEN-01; stories US-GEN01-004; contracts API-DOC-39, API-DOC-40
 * @story    US-GEN01-004
 * @contract API-DOC-39, API-DOC-40
 * @ac       AC-GEN-15, AC-GEN-16
 * @owasp   A01 AC-SEC-GEN-01
 * @owasp   A03 AC-SEC-GEN-02
 * @owasp   A09 AC-SEC-GEN-04
 */
export class DocumentTemplatesService {
  constructor(private readonly templates: TemplatesRepository, private readonly audit: AuditPort, private readonly now: () => Date = () => new Date()) {}

  /** @contract API-DOC-39 @ac AC-GEN-15, AC-GEN-16, AC-SEC-GEN-02 */
  async create(caller: Caller, input: unknown): Promise<TemplateRow> {
    this.allow(caller);
    try {
      const q = templateRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      if (await this.templates.findByName(caller.tenantId, q.name)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'name', problem: 'is already used by a template of this tenant' }] });
      const row = await this.templates.save({ id: randomUUID(), tenantId: caller.tenantId, name: q.name, kind: q.kind, body: q.body, placeholders: placeholders(q.body), ...(q.description === undefined ? {} : { description: q.description }), createdBy: caller.userId, createdAt: this.now() });
      await this.audit.write({ actorId: caller.userId, action: 'template.created', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { kind: row.kind, blanks: row.placeholders.length, chars: row.body.length } });
      return row;
    } catch (e) {
      await this.audit.write({ actorId: caller.userId, action: 'template.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, operation: 'create' } });
      throw e;
    }
  }

  /** @contract API-DOC-40 @ac AC-GEN-16 */
  async list(caller: Caller): Promise<TemplateRow[]> {
    this.allow(caller);
    return this.templates.list(caller.tenantId);
  }

  private allow(caller: Caller): void {
    if (!TEMPLATE_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
  }
}
