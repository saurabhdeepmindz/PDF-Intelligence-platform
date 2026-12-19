/**
 * @file    version-management.service.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The business rules of document versions. In plain words: list the versions of a document, read one by number, and add a new file as the next version; the new file is checked like an upload, the earlier files stay stored, and exactly one version is current.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/services/version-management.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-005
 * @ac       AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 * @contract API-DOC-12, API-DOC-13, API-DOC-14
 * @subtask  ST-DOC01-005-BE-02
 */


import { randomUUID } from 'node:crypto';
import type { RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import { PASSWORD_EXTRA, checkFile } from '../document-rules';
import type { DocumentStoragePort, IngestionSettingsPort, JobStartPort, MalwareScannerPort, PdfOpenerPort, TenantStatusPort } from '../document-ports';
import type { DocumentRow, SingleFileUploadRepository } from '../repositories/single-file-upload';
import type { VersionManagementRepository, VersionRow } from '../repositories/version-management';
import { MAX_VERSION_PAGE, VERSION_PAGE, VERSION_RULES, decodeVersionCursor } from '../version-rules';
import type { UploadInput } from './single-file-upload.service';
import { checkNewVersion } from './version-checks';

const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);
export interface VersionAdded { document: DocumentRow; version: VersionRow; jobId: string }

/**
 * VersionManagementService
 * Holds the business rules of the story.
 * In plain words: a document keeps every version under one document number; a new file is checked like an upload and becomes the current version, a file that fails adds nothing, and the earlier files stay stored.
 *
 * @rtm      epic EPIC-DOC-01; stories US-DOC01-005; contracts API-DOC-12, API-DOC-13, API-DOC-14
 * @story    US-DOC01-005
 * @contract API-DOC-12, API-DOC-13, API-DOC-14
 * @ac       AC-DOC-11, AC-DOC-12, AC-DOC-13, AC-DOC-14, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-03, AC-SEC-DOC-04
 * @owasp   A01 AC-SEC-DOC-01
 * @owasp   A03 AC-SEC-DOC-02
 * @owasp   A08 AC-SEC-DOC-03
 * @owasp   A09 AC-SEC-DOC-04
 */
export class VersionManagementService {
  constructor(
    private readonly versions: VersionManagementRepository,
    private readonly documents: Pick<SingleFileUploadRepository, 'find' | 'markQueued'>,
    private readonly storage: DocumentStoragePort,
    private readonly jobs: JobStartPort,
    private readonly tenants: TenantStatusPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly settings: IngestionSettingsPort,
    private readonly opener?: PdfOpenerPort,
    private readonly scanner?: MalwareScannerPort,
  ) {}

  /** @contract API-DOC-12 @ac AC-DOC-11, AC-DOC-12 */
  async listDocumentVersions(caller: Caller, params: unknown, query: unknown): Promise<{ items: VersionRow[]; nextCursor?: string }> {
    await this.allowed(caller);
    const p = await this.checked(caller, () => this.validator.validate(VERSION_RULES.path, params) as { document_id: string });
    const q = await this.checked(caller, () => {
      const v = this.validator.validate(VERSION_RULES.list, query ?? {}) as { limit?: number; cursor?: string };
      try { return { limit: Math.min(v.limit ?? VERSION_PAGE, MAX_VERSION_PAGE), after: v.cursor ? decodeVersionCursor(v.cursor) : undefined }; } catch { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'cursor', problem: 'is not valid for this list' }] }); }
    });
    const page = await this.versions.list(caller.tenantId, p.document_id, q.limit, q.after);
    if (!page) throw await this.refused(caller, 'NOT_FOUND');
    return page;
  }

  /** @contract API-DOC-13 @ac AC-DOC-12, AC-DOC-13 */
  async getDocumentVersion(caller: Caller, params: unknown): Promise<VersionRow> {
    await this.allowed(caller);
    const p = await this.checked(caller, () => this.validator.validate(VERSION_RULES.one, params) as { document_id: string; version_id: string });
    const found = await this.versions.find(caller.tenantId, p.document_id, Number(p.version_id));
    if (!found) throw await this.refused(caller, 'NOT_FOUND');
    return found;
  }

  /** @contract API-DOC-14 @ac AC-DOC-11, AC-DOC-14, AC-SEC-DOC-03 */
  async createDocumentVersion(caller: Caller, params: unknown, input: UploadInput, key?: string): Promise<VersionAdded> {
    await this.allowed(caller);
    const p = await this.checked(caller, () => this.validator.validate(VERSION_RULES.path, params) as { document_id: string });
    const own = await this.settings.of(caller.tenantId);
    const extra = await this.checked(caller, () => this.validator.validate(PASSWORD_EXTRA, input.fields) as { password?: string });
    const file = await this.checked(caller, () => checkFile(input.file, own.maxUploadBytes));
    const run = async (): Promise<VersionAdded> => {
      const current = await this.documents.find(caller.tenantId, p.document_id);
      if (!current) throw await this.refused(caller, 'NOT_FOUND');
      const ok = await checkNewVersion({ audit: this.audit, opener: this.opener, scanner: this.scanner }, caller, { bytes: file.bytes, password: extra.password }, current.contentHash, own);
      const keys = [await this.storage.put(caller.tenantId, randomUUID(), file.bytes)];
      if (ok.working) keys.push(await this.storage.put(caller.tenantId, randomUUID(), ok.working).catch(async (e: Error) => { await this.storage.remove(keys[0]); throw e; }));
      const added = await this.versions.add(caller.tenantId, p.document_id, { storageKey: keys[0], repairedStorageKey: keys[1], repairNote: ok.note, contentHash: ok.hash, sizeBytes: file.bytes.length, originalName: file.name.slice(-200), contentType: 'application/pdf', pageCount: ok.pageCount, createdBy: caller.userId, conformance: ok.conformance })
        .catch(async (e: Error) => { await Promise.all(keys.map((k) => this.storage.remove(k))); throw e; });
      if (!added) { await Promise.all(keys.map((k) => this.storage.remove(k))); throw await this.refused(caller, 'NOT_FOUND'); }
      let started: { jobId: string };
      try { started = await this.jobs.start(caller, p.document_id, current.profile); } catch (e) {
        await this.audit.write({ actorId: caller.userId, action: 'document.queue_failed', tenantId: caller.tenantId, result: 'failure', targetId: p.document_id, detail: { code: (e as Error).message, version: added.version } });
        throw e;
      }
      const document = (await this.documents.markQueued(caller.tenantId, p.document_id, started.jobId)) ?? (await this.documents.find(caller.tenantId, p.document_id)) ?? current;
      await this.audit.write({ actorId: caller.userId, action: 'document.version_added', tenantId: caller.tenantId, result: 'success', targetId: p.document_id, detail: { version: added.version, size_bytes: added.sizeBytes, job_id: started.jobId, pages: ok.pageCount ?? null } });
      return { document, version: added, jobId: started.jobId };
    };
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:version:${p.document_id}:${key}`, run) : run();
  }

  private async allowed(caller: Caller): Promise<void> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) throw await this.refused(caller, 'TRANSITION_REFUSED');
  }

  private async checked<T>(caller: Caller, check: () => T): Promise<T> {
    try { return check(); } catch (e) {
      const code = (e as Error).message;
      if (code === 'VALIDATION_FAILED' || code === 'PAYLOAD_TOO_LARGE') throw await this.refused(caller, code, (e as { fields?: unknown }).fields);
      throw e;
    }
  }

  private async refused(caller: Caller, code: string, fields?: unknown): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: 'version' } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
