/**
 * @file    ingest-by-reference.service.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Rules of ingest by reference. In plain words: the caller names a secure web address on a host the tenant allowed; the platform fetches the file with the credential the caller sent, keeps the address with the document, and a fetch that fails ends in a Failed document with a plain reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/services/ingest-by-reference.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-004
 * @ac       AC-ING-16, AC-ING-17, AC-ING-18, AC-ING-19, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @contract API-DOC-05
 * @subtask  ST-ING01-004-BE-03
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import { FetchFailure } from '../document-ports';
import type { DocumentFetcherPort, DocumentStoragePort, IngestionSettingsPort, JobStartPort, MalwareScannerPort, PdfOpenerPort, TenantStatusPort } from '../document-ports';
import { checkFields, isPdf, resolveProfile, safeName } from '../document-rules';
import type { DocumentFields } from '../document-rules';
import { checkAddress, nameFromAddress, parseAllowedHosts, REFERENCE_EXTRA } from '../reference-rules';
import type { CheckedAddress } from '../reference-rules';
import type { ProcessingStatusTrackingRepository } from '../repositories/processing-status-tracking';
import type { SingleFileUploadRepository } from '../repositories/single-file-upload';
import { DocumentIntake } from './document-intake';
import type { UploadResult } from './document-intake';
import type { DuplicateDetectionService } from './duplicate-detection.service';

/** The hash a document that holds no file carries (the table requires 64 hex characters); no real file has it. */
const NO_FILE_HASH = '0'.repeat(64);
const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);
type Checked = { fields: DocumentFields & { profile: string }; address: CheckedAddress; token?: string; password?: string };

/**
 * IngestByReferenceService
 * Holds the business rules of the story.
 * In plain words: a tenant gives a secure address instead of a file; the platform fetches it from allowed hosts only, never from inside the network.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-004; contracts API-DOC-05
 * @story    US-ING01-004
 * @contract API-DOC-05
 * @ac       AC-ING-16, AC-ING-17, AC-ING-18, AC-ING-19, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-04
 * @owasp   A01 AC-SEC-ING-01
 * @owasp   A03 AC-SEC-ING-02
 * @owasp   A09 AC-SEC-ING-04
 */
export class IngestByReferenceService {
  private readonly intake: DocumentIntake;

  constructor(
    private readonly repo: SingleFileUploadRepository,
    private readonly status: Pick<ProcessingStatusTrackingRepository, 'recordStatus'>,
    storage: DocumentStoragePort,
    jobs: JobStartPort,
    private readonly fetcher: DocumentFetcherPort,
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

  /** @contract API-DOC-05 @ac AC-ING-16, AC-ING-17, AC-ING-18, AC-ING-19, AC-SEC-ING-04 */
  async ingestByReference(caller: Caller, input: unknown, key?: string): Promise<UploadResult> {
    if (!ROLES.has(caller.role)) await this.refuse(caller, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, 'TRANSITION_REFUSED');
    const own = await this.settings.of(caller.tenantId);
    const ok = await this.checked(caller, () => this.check(input, own.allowedHosts.join(','), own));
    const run = async (): Promise<UploadResult> => {
      let bytes: Buffer;
      try {
        bytes = await this.fetcher.fetch({ url: ok.address.url, token: ok.token, maxBytes: own.maxUploadBytes });
        if (bytes.length === 0) throw new FetchFailure('The file is empty.');
        if (!isPdf(bytes)) throw new FetchFailure('The file is not a PDF document.');
      } catch (e) {
        return this.failed(caller, ok, e instanceof FetchFailure ? e.reason : 'The address could not be reached.');
      }
      return this.intake.accept(caller, { fields: ok.fields, name: nameFromAddress(ok.address.url), bytes, sourceLocation: ok.address.location, password: ok.password }, own, key);
    };
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:by-reference:${key}`, run) : run();
  }

  /** Every field and the address are checked and all problems are returned together. */
  private check(input: unknown, hosts: string, own: Parameters<typeof resolveProfile>[1]): Checked {
    const problems: FieldProblem[] = [];
    const attempt = <T>(run: () => T): T | undefined => {
      try { return run(); } catch (e) {
        const f = (e as { fields?: FieldProblem[] }).fields;
        if (!f) throw e;
        problems.push(...f);
        return undefined;
      }
    };
    const body = (input && typeof input === 'object' && !Array.isArray(input) ? input : {}) as Record<string, unknown>;
    const parsed = attempt(() => checkFields(this.validator, body, REFERENCE_EXTRA));
    const fields = parsed && attempt(() => ({ ...parsed.fields, profile: resolveProfile(parsed.fields.profile, own) }));
    const address = typeof body.url === 'string' ? attempt(() => checkAddress(body.url as string, parseAllowedHosts(hosts))) : undefined;
    if (problems.length || !parsed || !fields || !address) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
    return { fields, address, token: parsed.rest.access_token as string | undefined, password: parsed.rest.password as string | undefined };
  }

  /** A fetch that gave no usable file leaves a Failed document with the reason, so the caller can read it on the status route. */
  private async failed(caller: Caller, ok: Checked, reason: string): Promise<UploadResult> {
    const f = ok.fields;
    const row = await this.repo.save({ id: globalThis.crypto.randomUUID(), tenantId: caller.tenantId, title: f.title, description: f.description, externalRef: f.externalRef, owner: f.owner, tags: f.tags, metadata: f.metadata, profile: f.profile, originalName: safeName(nameFromAddress(ok.address.url)), contentType: 'application/pdf', sizeBytes: 0, contentHash: NO_FILE_HASH, storageKey: '', createdBy: caller.userId, sourceLocation: ok.address.location });
    await this.status.recordStatus(caller.tenantId, row.id, 'Failed', reason);
    await this.audit.write({ actorId: caller.userId, action: 'document.fetch_failed', tenantId: caller.tenantId, result: 'failure', targetId: row.id, detail: { source: ok.address.location, reason } });
    return { document: (await this.repo.find(caller.tenantId, row.id)) ?? row, jobId: '' };
  }

  private async refuse(caller: Caller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      if ((e as Error).message === 'VALIDATION_FAILED') await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED' } });
      throw e;
    }
  }
}
