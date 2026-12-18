/**
 * @file    bulk-batch-upload.service.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Rules of the batch upload. In plain words: several PDF files, or one ZIP, are sent in one request; every file becomes its own document and job, a file that is refused does not stop the others, and the batch reports how many files are complete, running and failed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/services/bulk-batch-upload.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-002
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @subtask  ST-ING01-002-BE-02
 */


import { randomUUID } from 'node:crypto';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import { BATCH_RULES, DEFAULT_PAGE, isZipUpload, titleFromName } from '../batch-rules';
import type { DocumentStoragePort, IngestionSettingsPort, JobStartPort, TenantStatusPort } from '../document-ports';
import { checkFields, isPdf, resolveProfile } from '../document-rules';
import type { DocumentFields, IngestionSettings, UploadedFile } from '../document-rules';
import type { BatchCounts, BatchFile, BatchRow, BulkBatchUploadRepository, RefusedFile } from '../repositories/bulk-batch-upload';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { readZip } from '../zip-reader';
import { DocumentIntake } from './document-intake';
import type { DuplicateDetectionService } from './duplicate-detection.service';
import type { ProcessingStatusTrackingService } from './processing-status-tracking.service';

export interface BatchInput { fields: Record<string, unknown>; files: UploadedFile[] }
export interface FileOutcome { fileName: string; accepted: boolean; documentId?: string; jobId?: string; duplicateOf?: string; linked?: boolean; quarantined?: boolean; reason?: string }
export interface BatchCreated { batch: BatchRow; files: FileOutcome[] }
export interface BatchSummary { batch: BatchRow; counts: BatchCounts }
export interface BatchDetail extends BatchSummary { files: (BatchFile & { statusNow: string; reasonNow?: string })[] }
const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);
const MB = 1024 * 1024;

/**
 * BulkBatchUploadService
 * Holds the business rules of the story.
 * In plain words: a batch is a list of files that each go through the normal upload path on their own, so one bad file never stops the rest.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-002; contracts API-BAT-01, API-BAT-02, API-BAT-03
 * @story    US-ING01-002
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @owasp   A01 AC-SEC-ING-01
 * @owasp   A03 AC-SEC-ING-02
 * @owasp   A04 AC-SEC-ING-03
 * @owasp   A09 AC-SEC-ING-04
 */
export class BulkBatchUploadService {
  private readonly intake: DocumentIntake;

  constructor(
    private readonly batches: BulkBatchUploadRepository,
    documents: SingleFileUploadRepository,
    storage: DocumentStoragePort,
    jobs: JobStartPort,
    private readonly status: Pick<ProcessingStatusTrackingService, 'getDocumentStatus'>,
    private readonly tenants: TenantStatusPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly settings: IngestionSettingsPort,
    duplicates: DuplicateDetectionService,
  ) {
    this.intake = new DocumentIntake(documents, storage, jobs, audit, duplicates);
  }

  /** @contract API-BAT-01 @ac AC-ING-06, AC-ING-07, AC-ING-09, AC-ING-10, AC-SEC-ING-04 */
  async createBatch(caller: Caller, input: BatchInput, key?: string): Promise<BatchCreated> {
    await this.allowed(caller);
    const own = await this.settings.of(caller.tenantId);
    const ok = await this.checked(caller, () => this.check(input, own));
    const run = async (): Promise<BatchCreated> => {
      const batch = await this.batches.save({ id: randomUUID(), tenantId: caller.tenantId, title: ok.title, fileCount: ok.files.length + ok.skipped.length, totalBytes: ok.files.reduce((n, f) => n + f.bytes.length, 0), createdBy: caller.userId });
      const outcomes: FileOutcome[] = ok.skipped.map((s) => ({ fileName: s.name, accepted: false, reason: s.reason }));
      for (const [i, f] of ok.files.entries()) outcomes.push(await this.one(caller, batch.id, f, ok.fields, own, key ? `${key}:${i}` : undefined));
      const refused: RefusedFile[] = outcomes.filter((o) => !o.accepted).map((o) => ({ fileName: o.fileName, reason: o.reason ?? 'was refused' }));
      await this.batches.setRefused(caller.tenantId, batch.id, refused);
      await this.audit.write({ actorId: caller.userId, action: 'batch.created', tenantId: caller.tenantId, result: 'success', targetId: batch.id, detail: { files: outcomes.length, accepted: outcomes.length - refused.length, refused: refused.length } });
      return { batch: { ...batch, refused }, files: outcomes };
    };
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:batch:${key}`, run) : run();
  }

  /** @contract API-BAT-02 @ac AC-ING-08 */
  async listBatches(caller: Caller, query: unknown): Promise<{ items: BatchSummary[]; nextCursor?: string }> {
    await this.allowed(caller);
    const q = await this.checked(caller, () => this.validator.validate(BATCH_RULES.list, query ?? {}) as { limit?: number; cursor?: string });
    const page = await this.batches.list(caller.tenantId, { limit: q.limit ?? DEFAULT_PAGE, cursor: q.cursor });
    const counts = await this.batches.counts(caller.tenantId, page.items.map((b) => b.id));
    return { items: page.items.map((batch) => ({ batch, counts: counts[batch.id] })), nextCursor: page.nextCursor };
  }

  /** @contract API-BAT-03 @ac AC-ING-07, AC-ING-08, AC-ING-09 */
  async getBatch(caller: Caller, params: unknown): Promise<BatchDetail> {
    await this.allowed(caller);
    const p = await this.checked(caller, () => this.validator.validate(BATCH_RULES.path, params) as { batch_id: string });
    const batch = await this.batches.find(caller.tenantId, p.batch_id);
    if (!batch) return this.refuse(caller, 'NOT_FOUND', p.batch_id);
    const files = await Promise.all((await this.batches.files(caller.tenantId, batch.id)).map(async (f) => {
      const now = await this.status.getDocumentStatus(caller, { document_id: f.id });
      return { ...f, statusNow: now.status, reasonNow: now.reason };
    }));
    const counts = { complete: 0, running: 0, failed: 0 };
    for (const f of files) counts[f.statusNow === 'Completed' ? 'complete' : f.statusNow === 'Failed' || f.statusNow === 'Quarantined' ? 'failed' : 'running'] += 1;
    return { batch, counts, files };
  }

  /** One file goes through the same intake as a single upload; whatever goes wrong with it stays with it. */
  private async one(caller: Caller, batchId: string, f: UploadedFile, fields: DocumentFields & { profile: string }, own: IngestionSettings, key?: string): Promise<FileOutcome> {
    if (f.bytes.length === 0) return { fileName: f.name, accepted: false, reason: 'is empty' };
    if (f.bytes.length > own.maxUploadBytes) return { fileName: f.name, accepted: false, reason: `is larger than ${Math.floor(own.maxUploadBytes / MB)} MB` };
    if (!isPdf(f.bytes)) return { fileName: f.name, accepted: false, reason: 'is not a PDF document' };
    try {
      const r = await this.intake.accept(caller, { fields: { ...fields, title: titleFromName(f.name) }, name: f.name, bytes: f.bytes, batchId }, own, key);
      return { fileName: f.name, accepted: true, documentId: r.document.id, jobId: r.jobId || undefined, duplicateOf: r.duplicateOf, linked: r.linked, quarantined: r.quarantined };
    } catch (e) {
      const hint = (e as { hint?: string }).hint;
      if ((e as Error).message === 'DUPLICATE_DOCUMENT') return { fileName: f.name, accepted: false, reason: `is a duplicate. ${hint ?? ''}`.trim() };
      const problem = (e as { fields?: { problem: string }[] }).fields?.[0]?.problem;
      if (problem) return { fileName: f.name, accepted: false, reason: problem };
      return { fileName: f.name, accepted: false, reason: 'could not be processed' };
    }
  }

  /** The request is checked as a whole: fields, the number of files and the total size; a ZIP is opened first. */
  private check(input: BatchInput, own: IngestionSettings): { fields: DocumentFields & { profile: string }; title?: string; files: UploadedFile[]; skipped: { name: string; reason: string }[] } {
    const problems: FieldProblem[] = [];
    let fields: (DocumentFields & { profile: string }) | undefined;
    let title: string | undefined;
    try {
      const { batch_title: bt, ...rest } = input.fields;
      const parsed = checkFields(this.validator, { ...rest, title: 'batch' }, BATCH_RULES.extra);
      title = (this.validator.validate(BATCH_RULES.extra, bt === undefined ? {} : { batch_title: bt }) as { batch_title?: string }).batch_title;
      fields = { ...parsed.fields, profile: resolveProfile(parsed.fields.profile, own) };
    } catch (e) {
      const f = (e as { fields?: FieldProblem[] }).fields;
      if (!f) throw e;
      problems.push(...f.filter((x) => x.field !== 'title'));
    }
    let files = input.files;
    let skipped: { name: string; reason: string }[] = [];
    if (files.length === 0) problems.push({ field: 'files', problem: 'at least one file or one ZIP file is required' });
    else if (files.length === 1 && isZipUpload(files[0].name, files[0].contentType)) {
      try {
        const z = readZip(files[0].bytes, { maxEntries: own.maxBatchFiles + 50, maxTotalBytes: own.maxBatchBytes });
        files = z.files.map((x) => ({ name: x.name, contentType: 'application/pdf', bytes: x.bytes }));
        skipped = z.skipped;
        if (files.length === 0 && skipped.length === 0) problems.push({ field: 'files', problem: 'the ZIP file holds no PDF files' });
      } catch (e) {
        const reason = { ZIP_TOO_MANY: `holds too many files (the limit is ${own.maxBatchFiles})`, ZIP_TOO_LARGE: `would unpack to more than ${Math.floor(own.maxBatchBytes / MB)} MB`, ZIP_INVALID: 'is not a readable ZIP file' }[(e as Error).message];
        if (!reason) throw e;
        problems.push({ field: 'files', problem: reason });
      }
    }
    if (files.length > own.maxBatchFiles) problems.push({ field: 'files', problem: `at most ${own.maxBatchFiles} files may be sent in one batch` });
    if (!problems.length && files.reduce((n, f) => n + f.bytes.length, 0) > own.maxBatchBytes) throw new Error('PAYLOAD_TOO_LARGE');
    if (problems.length || !fields) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
    return { fields, title, files, skipped };
  }

  private async allowed(caller: Caller): Promise<void> {
    if (!ROLES.has(caller.role)) await this.refuse(caller, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, 'TRANSITION_REFUSED');
  }

  private async refuse(caller: Caller, code: string, targetId?: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'batch.refused', tenantId: caller.tenantId, result: 'refused', ...(targetId ? { targetId } : {}), detail: { code } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const code = (e as Error).message;
      if (code === 'VALIDATION_FAILED' || code === 'PAYLOAD_TOO_LARGE') await this.audit.write({ actorId: caller.userId, action: 'batch.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
      throw e;
    }
  }
}
