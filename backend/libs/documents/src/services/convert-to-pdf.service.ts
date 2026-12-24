/**
 * @file    convert-to-pdf.service.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * The business rules of converting a file to PDF. In plain words: a caller sends a DOCX, XLSX, PPTX, HTML, PNG or JPEG file; the platform makes a PDF of it (stand-in converter) and takes it in like an upload, so it goes through the usual checking and processing; the original name and the date of conversion are kept with the result.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/services/convert-to-pdf.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { UploadedFile } from '../document-rules';
import { MAX_UPLOAD_BYTES } from '../document-rules';
import { convertToPdf } from '../generation/convert/convert-to-pdf';
import { ConvertProblem } from '../generation/convert/text-model';
import type { UploadInput, UploadResult } from './single-file-upload.service';

export const CONVERT_ROLES: ReadonlySet<string> = new Set(['A1', 'A2', 'A4']);
export interface ConvertAnswer { result: UploadResult; convertedFrom: string; format: string; pages: number }

/** The name of the file without its folder and extension, as a title when the caller gave none. */
const stem = (name: string): string => (name.split(/[\\/]/).pop() ?? '').replace(/\.[^.]*$/, '').trim().slice(0, 200) || 'converted';

/**
 * ConvertToPdfService
 * Holds the business rules of the story.
 * In plain words: converts one file of a supported format to a PDF and hands it to the upload of the platform; nothing is kept when the file cannot be converted or the upload refuses it.
 *
 * @rtm      epic EPIC-GEN-01; stories US-GEN01-003; contract API-DOC-27
 * @story    US-GEN01-003
 * @contract API-DOC-27
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13
 * @owasp   A01 AC-SEC-GEN-01
 * @owasp   A03 AC-SEC-GEN-02
 * @owasp   A09 AC-SEC-GEN-04
 */
export class ConvertToPdfService {
  constructor(
    private readonly uploads: { createDocument(caller: Caller, input: UploadInput, key?: string): Promise<UploadResult> },
    private readonly audit: AuditPort,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /** @contract API-DOC-27 @ac AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-02 */
  async convert(caller: Caller, input: UploadInput, key?: string): Promise<ConvertAnswer> {
    if (!CONVERT_ROLES.has(caller.role)) return this.refuse(caller, 'FORBIDDEN');
    const file = input.file;
    if (!file) return this.invalid(caller, 'file', 'is required');
    if (file.bytes.length === 0) return this.invalid(caller, 'file', 'is empty');
    if (file.bytes.length > MAX_UPLOAD_BYTES) return this.refuse(caller, 'PAYLOAD_TOO_LARGE');
    let made: ReturnType<typeof convertToPdf>;
    try { made = convertToPdf(file.name, file.bytes); } catch (e) {
      if (e instanceof ConvertProblem) return this.invalid(caller, 'file', e.problem);
      throw e;
    }
    const fields = { ...input.fields };
    if (fields.title === undefined) fields.title = stem(file.name);
    const given = fields.metadata;
    if (given === undefined || (typeof given === 'object' && given !== null && !Array.isArray(given))) {
      fields.metadata = { ...(given as Record<string, unknown> | undefined), converted_from: file.name.split(/[\\/]/).pop() ?? file.name, converted_at: this.clock().toISOString().slice(0, 10) };
    }
    const pdf: UploadedFile = { name: `${stem(file.name)}.pdf`, contentType: 'application/pdf', bytes: made.pdf };
    const result = await this.uploads.createDocument(caller, { fields, file: pdf }, key ? `convert:${key}` : undefined);
    await this.audit.write({ actorId: caller.userId, action: 'document.converted', tenantId: caller.tenantId, result: 'success', detail: { format: made.format, bytes_in: file.bytes.length, bytes_out: made.pdf.length, pages: made.pages } });
    return { result, convertedFrom: file.name.split(/[\\/]/).pop() ?? file.name, format: made.format, pages: made.pages };
  }

  private async refuse(caller: Caller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw new Error(code);
  }

  private async invalid(caller: Caller, field: string, problem: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', fields: [field], operation: 'convert' } });
    throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem }] });
  }
}
