/**
 * @file    large-file-resumable-upload.service.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Rules of the resumable upload. In plain words: a large file is announced, sent in numbered parts that can be sent again, and joined into one document only when every part is there and the whole is unchanged; an upload left open too long is cancelled and its parts removed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/libs/documents/src/services/large-file-resumable-upload.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ING01-003
 * @ac       AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @contract API-DOC-02, API-DOC-03, API-DOC-04
 * @subtask  ST-ING01-003-BE-02
 */


import { randomUUID } from 'node:crypto';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { DuplicateDetectionService } from './duplicate-detection.service';
import type { DocumentStoragePort, IngestionSettingsPort, JobStartPort, TenantStatusPort } from '../document-ports';
import { checkFields, isPdf, resolveProfile, safeName, sha256 } from '../document-rules';
import type { DocumentFields } from '../document-rules';
import type { LargeFileResumableUploadRepository, UploadRow } from '../repositories/large-file-resumable-upload';
import type { DocumentRow, SingleFileUploadRepository } from '../repositories/single-file-upload';
import { DEFAULT_PART_BYTES, MAX_OPEN_UPLOADS, PLATFORM_MAX_FILE_BYTES, RESUMABLE_RULES, expectedPartSize, expiryOf, firstMissing, missingParts, tooLarge, totalPartsOf } from '../resumable-rules';

export interface UploadView { uploadId: string; fileName: string; sizeBytes: number; partSizeBytes: number; totalParts: number; expiresAt: Date; partsReceived: number[]; nextPart: number | null }
export interface PartView extends UploadView { partNumber: number; partSha256: string }
export interface AcceptedView { document: DocumentRow; jobId: string; duplicateOf?: string; linked?: boolean }
const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);
const FILE_RULES = RESUMABLE_RULES.start;

/**
 * LargeFileResumableUploadService
 * Holds the business rules of the story.
 * In plain words: the parts are numbered, can be sent again and are checked one by one; the document exists only after the joined file matches its size and checksum.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-003; contracts API-DOC-02, API-DOC-03, API-DOC-04
 * @story    US-ING01-003
 * @contract API-DOC-02, API-DOC-03, API-DOC-04
 * @ac       AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 * @owasp   A01 AC-SEC-ING-01
 * @owasp   A03 AC-SEC-ING-02
 * @owasp   A04 AC-SEC-ING-03
 * @owasp   A09 AC-SEC-ING-04
 */
export class LargeFileResumableUploadService {
  constructor(
    private readonly repo: LargeFileResumableUploadRepository,
    private readonly documents: SingleFileUploadRepository,
    private readonly storage: DocumentStoragePort,
    private readonly jobs: JobStartPort,
    private readonly limits: IngestionSettingsPort,
    private readonly tenants: TenantStatusPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly duplicates: DuplicateDetectionService,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /** @contract API-DOC-02 @ac AC-ING-11, AC-ING-15 */
  async startResumableUpload(caller: Caller, input: unknown, key?: string): Promise<UploadView> {
    await this.allowed(caller);
    const ok = await this.checked(caller, async () => {
      if (typeof input !== 'object' || input === null || Array.isArray(input)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: '(body)', problem: 'must be an object' }] });
      const { file_name, size_bytes, part_size_bytes, sha256, ...rest } = input as Record<string, unknown>;
      const problems: FieldProblem[] = [];
      const attempt = <T>(run: () => T): T | undefined => {
        try { return run(); } catch (e) {
          const f = (e as { fields?: FieldProblem[] }).fields;
          if (!f) throw e;
          problems.push(...f);
          return undefined;
        }
      };
      const own = attempt(() => this.validator.validate(FILE_RULES, { file_name, size_bytes, part_size_bytes, sha256 }) as { file_name: string; size_bytes: number; part_size_bytes?: number; sha256?: string });
      const own_ = await this.limits.of(caller.tenantId);
      const limit = Math.min(PLATFORM_MAX_FILE_BYTES, own_.maxUploadBytes);
      if (own && own.size_bytes > limit) problems.push(tooLarge('size_bytes', limit));
      const fields = attempt(() => { const f = checkFields(this.validator, rest).fields; return { ...f, profile: resolveProfile(f.profile, own_) }; });
      if (problems.length || !own || !fields) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
      return { own, fields };
    });
    if ((await this.repo.countOpen(caller.tenantId, this.clock())) >= MAX_OPEN_UPLOADS) await this.refuse(caller, 'UPLOAD_LIMIT');
    const run = async (): Promise<UploadView> => {
      const partSize = ok.own.part_size_bytes ?? DEFAULT_PART_BYTES;
      const up = await this.repo.create({ tenantId: caller.tenantId, fileName: safeName(ok.own.file_name), sizeBytes: ok.own.size_bytes, partSizeBytes: partSize, totalParts: totalPartsOf(ok.own.size_bytes, partSize), sha256: ok.own.sha256, fields: ok.fields as unknown as Record<string, unknown>, expiresAt: expiryOf(this.clock()), createdBy: caller.userId });
      await this.audit.write({ actorId: caller.userId, action: 'document.upload_started', tenantId: caller.tenantId, result: 'success', targetId: up.id, detail: { size_bytes: up.sizeBytes, total_parts: up.totalParts } });
      return view(up, []);
    };
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:upload-start:${key}`, run) : run();
  }

  /** @contract API-DOC-03 @ac AC-ING-11, AC-ING-12, AC-SEC-ING-03 */
  async uploadPart(caller: Caller, params: unknown, bytes: Buffer | undefined): Promise<PartView> {
    await this.allowed(caller);
    const p = await this.checked(caller, () => this.validator.validate(RESUMABLE_RULES.part, params) as { upload_id: string; part_number: number });
    const up = await this.open(caller, p.upload_id);
    await this.checked(caller, () => {
      const problems: FieldProblem[] = [];
      if (p.part_number > up.totalParts) problems.push({ field: 'part_number', problem: `must be between 1 and ${up.totalParts}` });
      else if (!bytes || bytes.length !== expectedPartSize(p.part_number, up.totalParts, up.sizeBytes, up.partSizeBytes)) problems.push({ field: 'part', problem: `must be exactly ${expectedPartSize(p.part_number, up.totalParts, up.sizeBytes, up.partSizeBytes)} bytes` });
      else if (p.part_number === 1 && !isPdf(bytes)) problems.push({ field: 'file', problem: 'is not a PDF document' });
      if (problems.length) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: problems });
    }, up.id);
    const data = bytes as Buffer;
    const sha = sha256(data);
    const storageKey = await this.storage.putPart(caller.tenantId, up.id, p.part_number, data);
    const saved = await this.repo.savePart(caller.tenantId, up.id, { partNumber: p.part_number, sizeBytes: data.length, sha256: sha, storageKey });
    if (!saved) { await this.storage.remove(storageKey); return this.refuse(caller, 'TRANSITION_REFUSED', up.id); }
    if (saved.replacedKey) await this.storage.remove(saved.replacedKey);
    const have = (await this.repo.parts(up.id)).map((x) => x.partNumber);
    return { ...view(up, have), partNumber: p.part_number, partSha256: sha };
  }

  /** @contract API-DOC-04 @ac AC-ING-11, AC-ING-14 */
  async completeResumableUpload(caller: Caller, params: unknown, key?: string): Promise<AcceptedView> {
    await this.allowed(caller);
    const p = await this.checked(caller, () => this.validator.validate(RESUMABLE_RULES.upload, params) as { upload_id: string });
    const run = async (): Promise<AcceptedView> => {
      const found = await this.repo.find(caller.tenantId, p.upload_id);
      if (!found) return this.refuse(caller, 'NOT_FOUND', p.upload_id);
      if (found.status === 'completed' && found.documentId) {
        const doc = await this.documents.find(caller.tenantId, found.documentId);
        if (doc?.jobId) return { document: doc, jobId: doc.jobId };
      }
      const up = await this.open(caller, p.upload_id);
      const parts = await this.repo.parts(up.id);
      const missing = missingParts(up.totalParts, parts.map((x) => x.partNumber));
      if (missing.length) await this.checked(caller, () => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'parts', problem: `are missing: ${missing.join(', ')}` }] }); }, up.id);
      const id = randomUUID();
      const joined = await this.storage.join(caller.tenantId, id, parts.map((x) => x.storageKey));
      if (joined.sizeBytes !== up.sizeBytes || (up.sha256 && joined.sha256 !== up.sha256)) {
        await this.storage.remove(joined.key);
        await this.checked(caller, () => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'file', problem: 'does not match the size or checksum given when the upload was started' }] }); }, up.id);
      }
      const f = up.fields as unknown as DocumentFields & { profile: string };
      const verdict = await this.duplicates.check(caller.tenantId, joined.sha256, (await this.limits.of(caller.tenantId)).duplicatePolicy).catch(async (e: Error) => {
        await this.storage.remove(joined.key);
        await this.refuse(caller, e.message, up.id).catch(() => undefined);
        throw e;
      });
      if (verdict.kind === 'link') {
        await this.storage.remove(joined.key);
        await this.storage.removeMany((await this.repo.close(caller.tenantId, up.id, 'completed', verdict.existing.id)) ?? []);
        await this.audit.write({ actorId: caller.userId, action: 'document.duplicate_linked', tenantId: caller.tenantId, result: 'success', targetId: verdict.existing.id, detail: { upload_id: up.id } });
        return { document: verdict.existing, jobId: verdict.existing.jobId ?? '', duplicateOf: verdict.duplicateOf, linked: true };
      }
      let row: DocumentRow;
      try {
        row = await this.documents.save({ id, tenantId: caller.tenantId, title: f.title, description: f.description, externalRef: f.externalRef, owner: f.owner, tags: f.tags, metadata: f.metadata, profile: f.profile, originalName: up.fileName, contentType: 'application/pdf', sizeBytes: joined.sizeBytes, contentHash: joined.sha256, storageKey: joined.key, createdBy: caller.userId, ...(verdict.kind === 'version' ? { originalId: verdict.originalId, version: verdict.version } : {}) });
      } catch (e) { await this.storage.remove(joined.key); throw e; }
      let started: { jobId: string };
      try { started = await this.jobs.start(caller, id, f.profile, key); } catch (e) {
        await this.audit.write({ actorId: caller.userId, action: 'document.queue_failed', tenantId: caller.tenantId, result: 'failure', targetId: id, detail: { code: (e as Error).message } });
        throw e;
      }
      const queued = (await this.documents.markQueued(caller.tenantId, id, started.jobId)) ?? row;
      const keys = await this.repo.close(caller.tenantId, up.id, 'completed', id);
      await this.storage.removeMany(keys ?? []);
      await this.audit.write({ actorId: caller.userId, action: 'document.uploaded', tenantId: caller.tenantId, result: 'success', targetId: id, detail: { size_bytes: joined.sizeBytes, profile: f.profile, job_id: started.jobId, upload_id: up.id, ...(verdict.kind === 'none' ? {} : { duplicate_of: verdict.duplicateOf }) } });
      return { document: queued, jobId: started.jobId, ...(verdict.kind === 'none' ? {} : { duplicateOf: verdict.duplicateOf }), linked: false };
    };
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:upload-complete:${p.upload_id}:${key}`, run) : run();
  }

  /** Cancels every upload left open past its time and removes its parts; run by the scheduler. Returns how many were closed. */
  async expireStale(max = 100): Promise<number> {
    let closed = 0;
    for (const u of await this.repo.stale(this.clock(), max)) {
      const keys = await this.repo.close(u.tenantId, u.id, 'expired');
      if (keys) {
        await this.storage.removeMany(keys);
        await this.audit.write({ actorId: 'system', action: 'document.upload_expired', tenantId: u.tenantId, result: 'success', targetId: u.id, detail: {} });
        closed += 1;
      }
    }
    return closed;
  }

  /** The upload when it is this tenant's and open; one that is out of time is closed on the spot and its parts removed. */
  private async open(caller: Caller, id: string): Promise<UploadRow> {
    const up = await this.repo.find(caller.tenantId, id);
    if (!up) return this.refuse(caller, 'NOT_FOUND', id);
    if (up.status === 'open' && up.expiresAt.getTime() <= this.clock().getTime()) {
      await this.storage.removeMany((await this.repo.close(caller.tenantId, id, 'expired')) ?? []);
      return this.refuse(caller, 'UPLOAD_EXPIRED', id);
    }
    if (up.status !== 'open') return this.refuse(caller, up.status === 'expired' ? 'UPLOAD_EXPIRED' : 'TRANSITION_REFUSED', id);
    return up;
  }

  private async allowed(caller: Caller): Promise<void> {
    if (!ROLES.has(caller.role)) await this.refuse(caller, 'FORBIDDEN');
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) await this.refuse(caller, 'TRANSITION_REFUSED');
  }

  private async refuse(caller: Caller, code: string, targetId?: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', ...(targetId ? { targetId } : {}), detail: { code } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>, targetId?: string): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', ...(targetId ? { targetId } : {}), detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }
}

function view(up: UploadRow, have: number[]): UploadView {
  return { uploadId: up.id, fileName: up.fileName, sizeBytes: up.sizeBytes, partSizeBytes: up.partSizeBytes, totalParts: up.totalParts, expiresAt: up.expiresAt, partsReceived: have, nextPart: firstMissing(up.totalParts, have) };
}
