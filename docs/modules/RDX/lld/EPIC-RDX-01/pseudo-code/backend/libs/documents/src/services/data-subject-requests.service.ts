/**
 * @file    data-subject-requests.service.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * The business rules of data-subject requests. In plain words: a caller asks where a person's data is held (access), to correct it or to erase it across the documents of its own tenant; the request is recorded with its status and dates, the value looked for is never kept, and a correction or an erasure makes a new version of each document concerned.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-25
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/data-subject-requests.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RDX01-006
 * @ac       AC-RDX-24, AC-RDX-25, AC-RDX-26, AC-RDX-27, AC-RDX-28, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-04
 * @contract API-DOC-53, API-DOC-54, API-DOC-55
 * @subtask  ST-RDX01-006-BE-01
 */


import { randomUUID } from 'crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { decodeCursor } from '../catalogue-rules';
import type { CatalogueQuery } from '../catalogue-rules';
import { unusable } from '../operations/merge-split-rules';
import { redactedPdf, textBlocks } from '../redaction/redaction-apply';
import { DUE_DAYS, ERASED_MARK, MAX_DOCUMENTS, placesOf, subjectRequest } from '../redaction/subject-request-model';
import type { DocumentRow } from '../repositories/single-file-upload';
import type { SubjectRequestRow, SubjectRequestsRepository, SubjectResult } from '../repositories/data-subject-requests';
import { REDACTION_ROLES } from './pii-sensitive-data-detection.service';
import type { VersionPort } from './redaction.service';
import type { StructureAnswer } from './structured-output.service';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAGE = 100;

/** What the request needs of the catalogue of documents: the documents of one tenant, newest first, in pages. */
export interface DocumentLister { list(tenantId: string, cursor: string | undefined, limit: number): Promise<{ items: DocumentRow[]; nextCursor?: string }> }

/** The catalogue of documents as the request reads it: newest first, in pages. */
export const listerOf = (catalogue: { list(tenantId: string, q: CatalogueQuery): Promise<{ items: DocumentRow[]; nextCursor?: string }> }): DocumentLister => ({
  list: (tenantId, cursor, limit) => catalogue.list(tenantId, { limit, sort: '-created_at', ...(cursor ? { cursor: decodeCursor(cursor, '-created_at') } : {}) }),
});

/**
 * DataSubjectRequestsService
 * Holds the business rules of the data-subject requests.
 * In plain words: looks for a value in the text of the documents of the caller's own tenant (at most 200 documents, only those of the purpose named when one is given) and, for a correction or an erasure, writes each document concerned as a new version with the value replaced; the record keeps the kind, status, dates, counts and places, never the value; earlier versions are not touched.
 *
 * @rtm      epic EPIC-RDX-01; stories US-RDX01-006; contracts API-DOC-53, API-DOC-54, API-DOC-55
 * @story    US-RDX01-006
 * @contract API-DOC-53, API-DOC-54, API-DOC-55
 * @ac       AC-RDX-24, AC-RDX-25, AC-RDX-26, AC-RDX-27, AC-RDX-28
 * @owasp   A01 AC-SEC-RDX-01
 * @owasp   A03 AC-SEC-RDX-02
 * @owasp   A09 AC-SEC-RDX-04
 */
export class DataSubjectRequestsService {
  constructor(
    private readonly documents: DocumentLister,
    private readonly structure: { getContentStructure(caller: Caller, params: unknown, query: unknown): Promise<StructureAnswer> },
    private readonly versions: VersionPort,
    private readonly requests: SubjectRequestsRepository,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-DOC-53 @ac AC-RDX-24, AC-RDX-25, AC-RDX-27, AC-RDX-28 */
  async create(caller: Caller, input: unknown): Promise<SubjectRequestRow> {
    this.allow(caller);
    const q = subjectRequest(input);
    if (Array.isArray(q)) {
      await this.audit.write({ actorId: caller.userId, action: 'data_subject_request.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED' } });
      throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q.map((p) => ({ field: p.field, problem: p.problem })) });
    }
    const received = this.now();
    const found = await this.candidates(caller, q.purpose);
    const results: SubjectResult[] = [];
    let failure: string | null = null;
    let versions = 0;
    for (const d of found.documents) {
      try {
        const built = await this.structure.getContentStructure(caller, { document_id: d.id }, {});
        const blocks = textBlocks(built.document.sections);
        const places = placesOf(blocks, q.identifier);
        if (places.length === 0) continue;
        const result: SubjectResult = { documentId: d.id, title: d.title, version: built.document.document.version, occurrences: places.length, pages: [...new Set(places.map((p) => p.page))].sort((a, b) => a - b), newVersion: null };
        if (q.kind !== 'access') {
          const file = redactedPdf(blocks, places, q.kind === 'erasure' ? ERASED_MARK : (q.replacement as string));
          const added = await this.versions.addVersion(caller, d.id, { name: `${q.kind === 'erasure' ? 'erased' : 'corrected'}-${d.originalName}`.slice(-200), contentType: 'application/pdf', bytes: file.bytes }, `subject:${randomUUID()}`);
          result.newVersion = added.version;
          versions += 1;
        }
        results.push(result);
      } catch (e) {
        failure = `stopped at a document: ${(e as Error).message}`.slice(0, 200);
        break;
      }
    }
    const done = this.now();
    const row = await this.requests.save({
      id: randomUUID(), tenantId: caller.tenantId, kind: q.kind, status: failure ? 'partial' : found.truncated ? 'partial' : 'completed', reference: q.reference ?? null, purpose: q.purpose ?? null, identifierLength: q.identifier.length,
      receivedAt: received, dueAt: new Date(received.getTime() + DUE_DAYS * 86400000), completedAt: done, documentsScanned: found.documents.length, documentsMatched: results.length, occurrences: results.reduce((n, r) => n + r.occurrences, 0), versionsMade: versions,
      truncated: found.truncated, failure, results, createdBy: caller.userId,
    });
    await this.audit.write({ actorId: caller.userId, action: `data_subject_request.${q.kind}`, tenantId: caller.tenantId, result: failure ? 'failure' : 'success', targetId: row.id, detail: { documents: row.documentsMatched, occurrences: row.occurrences, versions } });
    return row;
  }

  /** @contract API-DOC-54 @ac AC-RDX-27 */
  async list(caller: Caller): Promise<SubjectRequestRow[]> {
    this.allow(caller);
    return this.requests.list(caller.tenantId);
  }

  /** @contract API-DOC-55 @ac AC-RDX-27 */
  async read(caller: Caller, params: unknown): Promise<SubjectRequestRow> {
    this.allow(caller);
    const id = (params as { request_id?: unknown } | null)?.request_id;
    const row = typeof id === 'string' && UUID.test(id) ? await this.requests.find(caller.tenantId, id.toLowerCase()) : undefined;
    if (!row) throw new Error('NOT_FOUND');
    return row;
  }

  /** The documents of the tenant that can be used (and of the purpose when one is named), newest first, at most 200. */
  private async candidates(caller: Caller, purpose: string | undefined): Promise<{ documents: DocumentRow[]; truncated: boolean }> {
    const documents: DocumentRow[] = [];
    let cursor: string | undefined;
    let truncated = false;
    do {
      const page = await this.documents.list(caller.tenantId, cursor, PAGE);
      for (const d of page.items) {
        if (d.tenantId !== caller.tenantId || unusable(d.status) || (purpose !== undefined && d.metadata?.purpose !== purpose)) continue;
        if (documents.length >= MAX_DOCUMENTS) { truncated = true; break; }
        documents.push(d);
      }
      cursor = truncated ? undefined : page.nextCursor;
    } while (cursor);
    return { documents, truncated };
  }

  private allow(caller: Caller): void {
    if (!REDACTION_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
  }
}
