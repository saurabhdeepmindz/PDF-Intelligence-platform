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


import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import { PASSWORD_EXTRA, checkFields, checkFile, resolveProfile } from '../document-rules';
import type { DocumentFields, IngestionSettings, UploadedFile } from '../document-rules';
import type { DocumentStoragePort, IngestionSettingsPort, JobStartPort, MalwareScannerPort, PdfOpenerPort, TenantStatusPort } from '../document-ports';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { DocumentIntake } from './document-intake';
import type { UploadResult } from './document-intake';
import type { DuplicateDetectionService } from './duplicate-detection.service';

export interface UploadInput { fields: Record<string, unknown>; file?: UploadedFile }
export type { UploadResult } from './document-intake';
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
    private readonly settings: IngestionSettingsPort,
    duplicates: DuplicateDetectionService,
    opener?: PdfOpenerPort,
    scanner?: MalwareScannerPort,
  ) {
    this.intake = new DocumentIntake(repo, storage, jobs, audit, duplicates, opener, scanner);
  }

  private readonly intake: DocumentIntake;

  /** @contract API-DOC-01 @ac AC-ING-01, AC-ING-02, AC-ING-05, AC-SEC-ING-04 */
  async createDocument(caller: Caller, input: UploadInput, key?: string): Promise<UploadResult> {
    if (!ROLES.has(caller.role)) await this.refuse(caller, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, 'TRANSITION_REFUSED');
    const own = await this.settings.of(caller.tenantId);
    const ok = await this.checked(caller, () => this.check(input, own));
    const run = (): Promise<UploadResult> => this.intake.accept(caller, { fields: ok, name: ok.file.name, bytes: ok.file.bytes, password: ok.password }, own, key);
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:upload:${key}`, run) : run();
  }

  /** Every field is checked and all problems are returned together; a file over the size limit is a separate refusal (413). */
  private check(input: UploadInput, own: IngestionSettings): DocumentFields & { profile: string; file: UploadedFile; password?: string } {
    const problems: FieldProblem[] = [];
    let fields: DocumentFields | undefined;
    let file: UploadedFile | undefined;
    let password: string | undefined;
    for (const run of [() => { const c = checkFields(this.validator, input.fields, PASSWORD_EXTRA); password = c.rest.password as string | undefined; fields = { ...c.fields, profile: resolveProfile(c.fields.profile, own) }; }, () => { file = checkFile(input.file, own.maxUploadBytes); }]) {
      try { run(); } catch (e) {
        const f = (e as { fields?: FieldProblem[] }).fields;
        if (!f) throw e;
        problems.push(...f);
      }
    }
    if (problems.length || !fields || !file) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
    return { ...(fields as DocumentFields & { profile: string }), file, password };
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
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field), ...(fields?.some((f) => f.field === 'file' && f.problem === 'is not a PDF document') ? { check: 'signature' } : {}) } });
      throw e;
    }
  }
}
