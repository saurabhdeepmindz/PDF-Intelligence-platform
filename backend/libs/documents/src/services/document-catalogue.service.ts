/**
 * @file    document-catalogue.service.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The business rules of the document catalogue. In plain words: a tenant lists and searches its own documents in pages and reads one document with its metadata and the history of its processing; another tenant's documents never appear and a refusal is recorded.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/services/document-catalogue.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-004
 * @ac       AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-06, API-DOC-07
 * @subtask  ST-DOC01-004-BE-02
 */


import type { RequestValidator } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { CATALOGUE_RULES, DEFAULT_PAGE, decodeCursor } from '../catalogue-rules';
import type { SortName } from '../catalogue-rules';
import type { TenantStatusPort } from '../document-ports';
import type { DocumentCatalogueRepository } from '../repositories/document-catalogue';
import type { StatusEvent } from '../repositories/processing-status-tracking';
import type { DocumentRow, SingleFileUploadRepository } from '../repositories/single-file-upload';

const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);
const MAX_HISTORY = 100;
export interface CatalogueEntry { document: DocumentRow; history?: StatusEvent[] }

/**
 * DocumentCatalogueService
 * Holds the business rules of the story.
 * In plain words: the catalogue of the documents of a tenant, searchable and in pages, with one entry per document and the processing history on the entry that is read on its own.
 *
 * @rtm      epic EPIC-DOC-01; stories US-DOC01-004; contracts API-DOC-06, API-DOC-07
 * @story    US-DOC01-004
 * @contract API-DOC-06, API-DOC-07
 * @ac       AC-DOC-06, AC-DOC-07, AC-DOC-08, AC-DOC-09, AC-DOC-10, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @owasp   A01 AC-SEC-DOC-01
 * @owasp   A03 AC-SEC-DOC-02
 * @owasp   A09 AC-SEC-DOC-04
 */
export class DocumentCatalogueService {
  constructor(
    private readonly catalogue: DocumentCatalogueRepository,
    private readonly documents: Pick<SingleFileUploadRepository, 'find'>,
    private readonly history: { history(tenantId: string, id: string): Promise<StatusEvent[]> },
    private readonly tenants: TenantStatusPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
  ) {}

  /** @contract API-DOC-06 @ac AC-DOC-06, AC-DOC-07, AC-DOC-09, AC-DOC-10 */
  async listDocuments(caller: Caller, query: unknown): Promise<{ items: CatalogueEntry[]; nextCursor?: string }> {
    await this.allowed(caller);
    const q = await this.checked(caller, () => {
      const v = this.validator.validate(CATALOGUE_RULES.list, query ?? {}) as { limit?: number; cursor?: string; status?: string; tag?: string; q?: string; sort?: SortName };
      const sort = v.sort ?? '-created_at';
      let cursor;
      try { cursor = v.cursor ? decodeCursor(v.cursor, sort) : undefined; } catch { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'cursor', problem: 'is not valid for this list' }] }); }
      return { limit: v.limit ?? DEFAULT_PAGE, cursor, status: v.status, tag: v.tag, q: v.q, sort };
    });
    const page = await this.catalogue.list(caller.tenantId, q);
    return { items: page.items.map((document) => ({ document })), nextCursor: page.nextCursor };
  }

  /** @contract API-DOC-07 @ac AC-DOC-06, AC-DOC-08, AC-DOC-09 */
  async getDocument(caller: Caller, params: unknown): Promise<CatalogueEntry> {
    await this.allowed(caller);
    const p = await this.checked(caller, () => this.validator.validate(CATALOGUE_RULES.path, params) as { document_id: string });
    const document = await this.documents.find(caller.tenantId, p.document_id);
    if (!document) throw await this.refused(caller, 'NOT_FOUND');
    return { document, history: (await this.history.history(caller.tenantId, document.id)).slice(-MAX_HISTORY) };
  }

  private async allowed(caller: Caller): Promise<void> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) throw await this.refused(caller, 'TRANSITION_REFUSED');
  }

  private async checked<T>(caller: Caller, check: () => T): Promise<T> {
    try { return check(); } catch (e) {
      if ((e as Error).message === 'VALIDATION_FAILED') throw await this.refused(caller, 'VALIDATION_FAILED', (e as { fields?: unknown }).fields);
      throw e;
    }
  }

  private async refused(caller: Caller, code: string, fields?: unknown): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: 'catalogue' } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
