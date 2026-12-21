/**
 * @file    searchable-pdf.service.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The business rules of the searchable PDF. In plain words: from the recognised words of a document the platform makes a copy of its file with an invisible text layer and stores it as a new version of the same document, so the original version is kept and the new one is linked to it; a page that could not be read stays a picture and is listed in the result. The rule has no route of its own yet: it is called by the operations of the other features of the module.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/services/searchable-pdf.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-006
 * @ac       AC-OCR-19, AC-OCR-20, AC-OCR-21, AC-OCR-22, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-006-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { DocumentStoragePort } from '../document-ports';
import { makeSearchable } from '../ocr/searchable-pdf';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import type { OcrForScannedPagesService } from './ocr-for-scanned-pages.service';
import type { VersionManagementService } from './version-management.service';

const ROLES = new Set(['A1', 'A2', 'A4']);
export interface SearchableMade { documentId: string; version: number; jobId: string; pagesMade: number[]; pagesLeft: Array<{ page: number; reason: string }> }

/**
 * SearchablePdfService
 * Holds the business rules of the story.
 * In plain words: the invisible text layer is written over the original pages and the result is stored as a new version; the original version is kept.
 *
 * @rtm      epic EPIC-OCR-01; stories US-OCR01-006
 * @story    US-OCR01-006
 * @contract API-CNT-08
 * @ac       AC-OCR-19, AC-OCR-20, AC-OCR-21, AC-OCR-22
 * @owasp   A01 AC-SEC-OCR-01
 * @owasp   A03 AC-SEC-OCR-02
 * @owasp   A09 AC-SEC-OCR-04
 */
export class SearchablePdfService {
  constructor(
    private readonly ocr: Pick<OcrForScannedPagesService, 'getContentOcr'>,
    private readonly documents: Pick<SingleFileUploadRepository, 'find'>,
    private readonly storage: Pick<DocumentStoragePort, 'read'>,
    private readonly versions: Pick<VersionManagementService, 'createDocumentVersion'>,
    private readonly audit: AuditPort,
  ) {}

  /** @ac AC-OCR-19, AC-OCR-20, AC-OCR-21, AC-OCR-22 */
  async makeSearchable(caller: Caller, params: unknown): Promise<SearchableMade> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, 'FORBIDDEN');
    const read = await this.ocr.getContentOcr(caller, params, {});   // access, tenant and document checks happen here
    const doc = await this.documents.find(caller.tenantId, read.documentId);
    if (!doc) throw await this.refused(caller, 'NOT_FOUND');
    let made;
    try { made = makeSearchable(await this.storage.read(caller.tenantId, doc.repairedStorageKey ?? doc.storageKey), read.pages); } catch (e) {
      throw await this.refused(caller, 'VALIDATION_FAILED', [{ field: 'document_id', problem: (e as Error).message }]);
    }
    if (!made.made.length) throw await this.refused(caller, 'VALIDATION_FAILED', [{ field: 'document_id', problem: made.left.length ? `no page could be read; ${made.left.length} page(s) stay pictures` : 'no page was recognised, so there is nothing to make searchable' }]);
    const stem = doc.originalName.replace(/\.pdf$/i, '').slice(0, 150);
    const added = await this.versions.createDocumentVersion(caller, params, { fields: {}, file: { name: `${stem}-searchable.pdf`, contentType: 'application/pdf', bytes: made.bytes } });
    await this.audit.write({ actorId: caller.userId, action: 'document.searchable_pdf_made', tenantId: caller.tenantId, result: 'success', targetId: read.documentId, detail: { version: added.version.version, from_version: read.version, pages_made: made.made.length, pages_left: made.left.length } });
    return { documentId: read.documentId, version: added.version.version, jobId: added.jobId, pagesMade: made.made, pagesLeft: made.left };
  }

  private async refused(caller: Caller, code: string, fields?: { field: string; problem: string }[]): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: 'searchable_pdf' } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
