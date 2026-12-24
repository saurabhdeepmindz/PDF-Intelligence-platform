/**
 * @file    export-structured-output.service.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Exports the structured content of a document. In plain words: a caller of the own tenant asks for a document in one format (JSON, Markdown, HTML, plain text or DOCX); the file is made from the approved or edited sections, carries the document number and version and the page of each section, is kept, and can be fetched again; a document that is not ready is refused with a reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/services/export-structured-output.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-001
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-26, API-DOC-38
 * @subtask  ST-GEN01-001-BE-02
 */


import { createHash, randomUUID } from 'crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { ExportRow, ExportsRepository } from '../repositories/export-structured-output';
import type { ExportContent } from '../generation/export-model';
import { assemblyDecision } from '../generation/assembly-policy';
import { ConvertProblem } from '../generation/convert/text-model';
import { exportRequest } from '../generation/export-request';
import type { ExportFormat } from '../generation/export-request';
import { writeExport } from '../generation/export-writers';
import { unusable } from '../operations/merge-split-rules';
import { refusing } from './content-refusal';

export const EXPORT_ROLES: ReadonlySet<string> = new Set(['A1', 'A2', 'A4', 'A5', 'A6']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export type { Unconverted } from '../generation/export-model';
export interface ExportFileAnswer { name: string; contentType: string; bytes: Buffer }

const slug = (t: string): string => t.normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'document';

/**
 * ExportStructuredOutputService
 * Holds the business rules of the story.
 * In plain words: makes, keeps and gives back exports of the structured content of a document of the caller's own tenant and only that tenant; a document that is in quarantine, failed or not yet checked is refused with the reason; the audit trail records numbers only, never the text or the name of the file.
 *
 * @rtm      epic EPIC-GEN-01; stories US-GEN01-001; contracts API-DOC-26, API-DOC-38
 * @story    US-GEN01-001
 * @contract API-DOC-26, API-DOC-38
 * @ac       AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05
 * @owasp   A01 AC-SEC-GEN-01
 * @owasp   A03 AC-SEC-GEN-02
 * @owasp   A09 AC-SEC-GEN-04
 */
export class ExportStructuredOutputService {
  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly content: { of(caller: Caller, doc: DocumentRow, format?: ExportFormat): Promise<ExportContent> },
    private readonly exports: ExportsRepository,
    private readonly storage: { put(tenantId: string, id: string, bytes: Buffer): Promise<string>; read(tenantId: string, key: string): Promise<Buffer> },
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
    private readonly drafts: { allowed(tenantId: string): Promise<boolean> } = { allowed: async () => false },
  ) {}

  /** @contract API-DOC-26 @ac AC-GEN-01, AC-GEN-02, AC-GEN-03, AC-GEN-04, AC-GEN-05 */
  async createExport(caller: Caller, params: unknown, input: unknown): Promise<ExportRow> {
    const doc = await this.own(caller, params);
    return refusing(this.audit, caller, async () => {
      const q = exportRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      const why = unusable(doc.status);
      if (why) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'document_id', problem: why }] });
      const found = await this.content.of(caller, doc, q.format);
      const decision = q.assemble ? assemblyDecision(found.source, found.approved, await this.drafts.allowed(caller.tenantId)) : { allowed: true, draft: false };
      if (!decision.allowed) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'document_id', problem: decision.problem }] });
      const content = q.assemble && decision.draft ? { ...found, title: `DRAFT - ${found.title}` } : found;
      const at = this.now();
      let file: ReturnType<typeof writeExport>;
      try { file = writeExport(q.format, content, at); } catch (e) {
        if (e instanceof ConvertProblem) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'document_id', problem: e.problem }] });
        throw e;
      }
      const id = randomUUID();
      const key = await this.storage.put(caller.tenantId, id, file.bytes);
      const row = await this.exports.save({ id, tenantId: caller.tenantId, documentId: doc.id, format: q.format, version: content.version, revision: content.revision, source: content.source, nodeCount: content.nodes.length, fileName: `${slug(doc.title)}-v${content.version}${q.assemble ? '-clean' : ''}.${file.extension}`, contentType: file.contentType, sizeBytes: file.bytes.length, sha256: createHash('sha256').update(file.bytes).digest('hex'), storageKey: key, createdBy: caller.userId, createdAt: at, draft: decision.draft }, q.assemble);
      await this.audit.write({ actorId: caller.userId, action: q.assemble ? 'document.assembled' : 'document.exported', tenantId: caller.tenantId, result: 'success', targetId: doc.id, detail: { format: q.format, version: content.version, revision: content.revision, source: content.source, nodes: content.nodes.length, bytes: file.bytes.length, export_id: id, ...(q.assemble ? { assembly_no: row.assemblyNo, draft: decision.draft } : {}) } });
      return { ...row, unconverted: content.unconverted ?? [] };
    });
  }

  /** @contract API-DOC-38 @ac AC-GEN-01 */
  async getExportFile(caller: Caller, params: unknown): Promise<ExportFileAnswer> {
    const doc = await this.own(caller, params);
    return refusing(this.audit, caller, async () => {
      const id = (params as Record<string, unknown> | undefined)?.export_id;
      const row = typeof id === 'string' && UUID.test(id) ? await this.exports.find(caller.tenantId, doc.id, id.toLowerCase()) : undefined;
      if (!row) throw new Error('NOT_FOUND');
      const bytes = await this.storage.read(caller.tenantId, row.storageKey);
      await this.audit.write({ actorId: caller.userId, action: 'document.export_downloaded', tenantId: caller.tenantId, result: 'success', targetId: doc.id, detail: { format: row.format, bytes: bytes.length, export_id: row.id } });
      return { name: row.fileName, contentType: row.contentType, bytes };
    });
  }

  /** The document of the path when it is the caller's own; any other value is not found (and recorded as refused). */
  private async own(caller: Caller, params: unknown): Promise<DocumentRow> {
    if (!EXPORT_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    return refusing(this.audit, caller, async () => {
      const id = (params as Record<string, unknown> | undefined)?.document_id;
      const doc = typeof id === 'string' && UUID.test(id) ? await this.documents.find(caller.tenantId, id.toLowerCase()) : undefined;
      if (!doc || doc.tenantId !== caller.tenantId) throw new Error('NOT_FOUND');
      return doc;
    });
  }
}
