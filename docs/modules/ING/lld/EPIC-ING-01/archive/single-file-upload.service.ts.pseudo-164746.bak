/**
 * @file    single-file-upload.service.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Rules of the single file upload. In plain words: one PDF per request, checked for size and content, kept with its title, tags and metadata, then handed to the processing queue; every acceptance and refusal is written to the audit trail.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/services/single-file-upload.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-01
 * @subtask  ST-ING01-001-BE-02
 */


import { randomUUID } from 'node:crypto';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import { DEFAULT_PROFILE, DOCUMENT_RULES, checkFile, checkMetadata, checkTags, safeName, sha256 } from '../document-rules';
import type { UploadedFile } from '../document-rules';
import type { DocumentStoragePort, JobStartPort, TenantStatusPort } from '../document-ports';
import type { DocumentRow, SingleFileUploadRepository } from '../repositories/single-file-upload';

export interface UploadInput { fields: Record<string, unknown>; file?: UploadedFile }
export interface UploadResult { document: DocumentRow; jobId: string }
const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);

/**
 * SingleFileUploadService
 * Holds the business rules of the story.
 * In plain words: a tenant sends one PDF with a title and gets a document number and a job to follow; a wrong request changes nothing.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-001; contracts API-DOC-01
 * @story    US-ING01-001
 * @contract API-DOC-01
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @owasp   A01 AC-SEC-ING-01
 * @owasp   A03 AC-SEC-ING-02
 * @owasp   A04 AC-SEC-ING-03
 * @owasp   A09 AC-SEC-ING-04
 */
export class SingleFileUploadService {
  constructor(
    private readonly repo: SingleFileUploadRepository,
    private readonly storage: DocumentStoragePort,
    private readonly jobs: JobStartPort,
    private readonly tenants: TenantStatusPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
  ) {}

  /** @contract API-DOC-01 @ac AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-04 */
  async createDocument(caller: Caller, input: UploadInput, key?: string): Promise<UploadResult> {
    if (!ROLES.has(caller.role)) await this.refuse(caller, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, 'TRANSITION_REFUSED');
    const ok = await this.checked(caller, () => this.check(input));
    const run = async (): Promise<UploadResult> => {
      const id = randomUUID();
      const storageKey = await this.storage.put(caller.tenantId, id, ok.file.bytes);
      let row: DocumentRow;
      try {
        row = await this.repo.save({ id, tenantId: caller.tenantId, title: ok.title, description: ok.description, externalRef: ok.externalRef, owner: ok.owner, tags: ok.tags, metadata: ok.metadata, profile: ok.profile, originalName: safeName(ok.file.name), contentType: 'application/pdf', sizeBytes: ok.file.bytes.length, contentHash: sha256(ok.file.bytes), storageKey, createdBy: caller.userId });
      } catch (e) {
        await this.storage.remove(storageKey);
        throw e;
      }
      let started: { jobId: string };
      try {
        started = await this.jobs.start(caller, id, ok.profile, key);
      } catch (e) {
        await this.audit.write({ actorId: caller.userId, action: 'document.queue_failed', tenantId: caller.tenantId, result: 'failure', targetId: id, detail: { code: (e as Error).message } });
        throw e;
      }
      const queued = (await this.repo.markQueued(caller.tenantId, id, started.jobId)) ?? row;
      await this.audit.write({ actorId: caller.userId, action: 'document.uploaded', tenantId: caller.tenantId, result: 'success', targetId: id, detail: { size_bytes: queued.sizeBytes, profile: ok.profile, job_id: started.jobId } });
      return { document: queued, jobId: started.jobId };
    };
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:upload:${key}`, run) : run();
  }

  /** Every field is checked and all problems are returned together; a file over the size limit is a separate refusal (413). */
  private check(input: UploadInput): { title: string; description?: string; externalRef?: string; owner?: string; profile: string; tags: string[]; metadata: ReturnType<typeof checkMetadata>; file: UploadedFile } {
    const { tags, metadata, ...scalars } = input.fields;
    const problems: FieldProblem[] = [];
    const attempt = <T>(run: () => T): T | undefined => {
      try { return run(); } catch (e) {
        const fields = (e as { fields?: FieldProblem[] }).fields;
        if (!fields) throw e;
        problems.push(...fields);
        return undefined;
      }
    };
    const s = attempt(() => this.validator.validate(DOCUMENT_RULES.create, scalars) as { title: string; description?: string; profile?: string; external_ref?: string; owner?: string });
    const t = attempt(() => checkTags(tags));
    const m = attempt(() => checkMetadata(metadata));
    const file = attempt(() => checkFile(input.file));
    if (problems.length || !s || !t || !m || !file) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
    return { title: s.title, description: s.description, externalRef: s.external_ref, owner: s.owner, profile: s.profile ?? DEFAULT_PROFILE, tags: t, metadata: m, file };
  }

  private async refuse(caller: Caller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }
}
