/**
 * @file    template-based-pdf-generation.service.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The business rules of generating PDFs from a template. In plain words: a caller names one of its own templates and gives the data of one document, or a list of rows for many; every blank must have data (a missing one is named and nothing is made); each document is taken in like an upload; when one fails, the ones already made are removed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/services/template-based-pdf-generation.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-004
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-28, API-DOC-39, API-DOC-40
 * @subtask  ST-GEN01-004-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { UploadedFile } from '../document-rules';
import { ConvertProblem } from '../generation/convert/text-model';
import { fillRows, generateRequest } from '../generation/template/template-model';
import type { GenerateRequest, Problem } from '../generation/template/template-model';
import { templatePdf } from '../generation/template/template-pdf';
import type { TemplateRow, TemplatesRepository } from '../repositories/document-templates';
import type { UploadInput, UploadResult } from './single-file-upload.service';

export const GENERATE_ROLES: ReadonlySet<string> = new Set(['A1', 'A2', 'A4']);
export interface GenerateAnswer { template: TemplateRow; results: UploadResult[] }
const slug = (t: string): string => t.normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'document';

/**
 * TemplateBasedPdfGenerationService
 * Holds the business rules of the story.
 * In plain words: fills a template of the caller's own tenant with the data of the request and takes each PDF in like an upload; a blank without data is named and nothing is made; the audit trail records numbers, never the data.
 *
 * @rtm      epic EPIC-GEN-01; stories US-GEN01-004; contract API-DOC-28
 * @story    US-GEN01-004
 * @contract API-DOC-28
 * @ac       AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18
 * @owasp   A01 AC-SEC-GEN-01
 * @owasp   A03 AC-SEC-GEN-02
 * @owasp   A09 AC-SEC-GEN-04
 */
export class TemplateBasedPdfGenerationService {
  constructor(
    private readonly templates: Pick<TemplatesRepository, 'find'>,
    private readonly uploads: { createDocument(caller: Caller, input: UploadInput, key?: string): Promise<UploadResult> },
    private readonly documents: { remove(tenantId: string, id: string): Promise<void> },
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-DOC-28 @ac AC-GEN-14, AC-GEN-15, AC-GEN-16, AC-GEN-17, AC-GEN-18, AC-SEC-GEN-02 */
  async generate(caller: Caller, input: unknown, key?: string): Promise<GenerateAnswer> {
    if (!GENERATE_ROLES.has(caller.role)) return this.refuse(caller, 'FORBIDDEN');
    const q = generateRequest(input);
    if (Array.isArray(q)) return this.invalid(caller, q);
    const template = await this.templates.find(caller.tenantId, q.templateId);
    if (!template) return this.refuse(caller, 'NOT_FOUND');
    const filled = fillRows(template.placeholders, q.rows, q.many);
    if (filled.problems.length) return this.invalid(caller, filled.problems);
    const pdfs: Array<{ bytes: Buffer; pages: number }> = [];
    for (const [i, values] of filled.values.entries()) {
      try { pdfs.push(templatePdf(template.kind, template.name, template.body, values)); } catch (e) {
        if (e instanceof ConvertProblem) return this.invalid(caller, [{ field: q.many ? `rows[${i}]` : 'data', problem: e.problem }]);
        throw e;
      }
    }
    const results = await this.take(caller, template, q, pdfs, key);
    await this.audit.write({ actorId: caller.userId, action: 'document.generated', tenantId: caller.tenantId, result: 'success', targetId: template.id, detail: { template_id: template.id, kind: template.kind, count: results.length, pages: pdfs.reduce((n, p) => n + p.pages, 0), bytes: pdfs.reduce((n, p) => n + p.bytes.length, 0) } });
    return { template, results };
  }

  /** Hands each PDF to the upload in order; if one fails the documents already made are removed and the failure is thrown. */
  private async take(caller: Caller, template: TemplateRow, q: Pick<GenerateRequest, 'title' | 'many' | 'metadata'>, pdfs: Array<{ bytes: Buffer; pages: number }>, key?: string): Promise<UploadResult[]> {
    const made: UploadResult[] = [];
    const day = this.now().toISOString().slice(0, 10);
    try {
      for (const [i, p] of pdfs.entries()) {
        const base = q.title ?? template.name;
        const title = q.many ? `${base} (${i + 1} of ${pdfs.length})` : base;
        const file: UploadedFile = { name: `${slug(base)}${q.many ? `-${i + 1}` : ''}.pdf`, contentType: 'application/pdf', bytes: p.bytes };
        const metadata = { ...(q.metadata ?? {}), template_id: template.id, template_name: template.name, generated_at: day };
        made.push(await this.uploads.createDocument(caller, { fields: { title, metadata }, file }, key ? `generate:${key}:${i}` : undefined));
      }
    } catch (e) {
      for (const r of made) await this.documents.remove(caller.tenantId, r.document.id);
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, operation: 'generate', undone: made.length } });
      throw e;
    }
    return made;
  }

  private async refuse(caller: Caller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: 'generate' } });
    throw new Error(code);
  }

  private async invalid(caller: Caller, fields: Problem[]): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'generate', problems: fields.length } });
    throw Object.assign(new Error('VALIDATION_FAILED'), { fields: fields.map((f) => ({ field: f.field, problem: f.problem })) });
  }
}
