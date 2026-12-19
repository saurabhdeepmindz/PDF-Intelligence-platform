/**
 * @file    document-intake.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * The shared intake step. In plain words: once the bytes of a document are in hand, check for an identical file, keep the bytes, write the row, queue the job and write the audit entry; used by the single upload and by ingest by reference.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ING01-001
 * @ac       AC-ING-01, AC-ING-02, AC-ING-05, AC-ING-33, AC-ING-35, AC-SEC-ING-04
 * @contract API-DOC-01, API-DOC-05
 * @subtask  ST-ING01-001-BE-02
 */


import { randomUUID } from 'node:crypto';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { safeName, sha256 } from '../document-rules';
import { checkConformance, summarise } from '../validation/conformance-rules';
import { profilePdf } from '../validation/profiling-rules';
import { quarantineReasons, scanActiveContent } from '../validation/active-content-rules';
import { assessStructure, repairNote } from '../validation/corruption-rules';
import { isEncrypted } from '../validation/pdf-scan';
import { preflight } from '../validation/preflight-rules';
import type { DocumentFields, IngestionSettings } from '../document-rules';
import type { DocumentStoragePort, JobStartPort, MalwareScannerPort, PdfOpenerPort } from '../document-ports';
import type { DocumentRow, SingleFileUploadRepository } from '../repositories/single-file-upload';
import type { DuplicateDetectionService } from './duplicate-detection.service';

/** `duplicateOf` names the first identical document of the tenant; `linked` is true when the upload was linked to it and nothing new was kept. */
export interface UploadResult { document: DocumentRow; jobId: string; duplicateOf?: string; linked?: boolean; quarantined?: boolean }
export interface Intake { fields: DocumentFields & { profile: string }; name: string; bytes: Buffer; sourceLocation?: string; batchId?: string; password?: string }

export class DocumentIntake {
  constructor(
    private readonly repo: SingleFileUploadRepository,
    private readonly storage: DocumentStoragePort,
    private readonly jobs: JobStartPort,
    private readonly audit: AuditPort,
    private readonly duplicates: DuplicateDetectionService,
    private readonly opener?: PdfOpenerPort,
    private readonly scanner?: MalwareScannerPort,
  ) {}

  async accept(caller: Caller, input: Intake, own: IngestionSettings, key?: string): Promise<UploadResult> {
    const ok = input.fields;
    const checked = preflight(input.bytes, { maxBytes: own.maxUploadBytes, maxPages: own.maxPages });
    if (!checked.ok) {
      const p = checked.problems[0];
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', check: p.check, ...(p.limit ? { limit: p.limit, found: p.found, allowed: p.allowed } : {}) } });
      throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: p.field, problem: p.problem }] });
    }
    const structure = assessStructure(input.bytes);
    if (structure.state === 'unrepairable') {
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', check: 'corruption', findings: structure.findings } });
      throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'file', problem: `is damaged and cannot be repaired: ${structure.findings[0]}${structure.unrecovered.length ? ` (${structure.unrecovered[0]})` : ''}` }] });
    }
    let working = structure.repaired;
    let note = structure.repaired ? repairNote(structure) : undefined;
    const protectedFile = isEncrypted(structure.repaired ?? input.bytes);
    if (protectedFile) {
      const opened = input.password && this.opener ? await this.opener.open(structure.repaired ?? input.bytes, input.password) : undefined;
      if (opened?.kind !== 'opened') {
        const wrong = opened?.kind === 'wrong_password';
        await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', check: 'encryption', reason: wrong ? 'wrong_password' : 'no_password' } });
        throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [wrong ? { field: 'password', problem: 'does not open this file' } : { field: 'file', problem: 'is password protected: send the password in the field password' }] });
      }
      working = opened.bytes;
      note = `${note ? `${note} ` : ''}Opened with the password supplied with the request; the copy kept for processing is not protected.`;
    }
    const hash = sha256(input.bytes);
    const verdict = await this.duplicates.check(caller.tenantId, hash, own.duplicatePolicy).catch(async (e: Error) => {
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: e.message } });
      throw e;
    });
    if (verdict.kind === 'link') {
      await this.audit.write({ actorId: caller.userId, action: 'document.duplicate_linked', tenantId: caller.tenantId, result: 'success', targetId: verdict.existing.id, detail: {} });
      return { document: verdict.existing, jobId: verdict.existing.jobId ?? '', duplicateOf: verdict.duplicateOf, linked: true };
    }
    const reasons = quarantineReasons(scanActiveContent(working ?? input.bytes), await this.scanner?.scan(working ?? input.bytes).then((v) => (v.clean ? undefined : v.signature)));
    const profile = profilePdf(working ?? input.bytes);
    const conformance = checkConformance(working ?? input.bytes, own.conformanceStandards ?? ['pdfa', 'pdfua']);
    if (own.conformanceBlock && conformance.some((r) => !r.conforms)) {
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', check: 'conformance', failed: conformance.filter((r) => !r.conforms).map((r) => ({ standard: r.standard, rules: r.failed.map((f) => f.rule) })) } });
      throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'file', problem: `does not meet the standards the tenant requires (${summarise(conformance)})` }] });
    }
    const id = randomUUID();
    const storageKey = await this.storage.put(caller.tenantId, id, input.bytes);
    const repairedStorageKey = working ? await this.storage.put(caller.tenantId, randomUUID(), working).catch(async (e: Error) => { await this.storage.remove(storageKey); throw e; }) : undefined;
    let row: DocumentRow;
    try {
      row = await this.repo.save({ id, tenantId: caller.tenantId, title: ok.title, description: ok.description, externalRef: ok.externalRef, owner: ok.owner, tags: ok.tags, metadata: ok.metadata, profile: ok.profile, originalName: safeName(input.name), contentType: 'application/pdf', sizeBytes: input.bytes.length, contentHash: hash, storageKey, ...(reasons.length ? { status: 'Quarantined' as const, statusReason: `Quarantined: the file ${reasons.join(' and ')}.` } : {}), ...(repairedStorageKey ? { repairedStorageKey, repairNote: note } : {}), ...(conformance.length ? { conformance } : {}), ...(checked.look.pageCount > 0 ? { pageCount: checked.look.pageCount } : {}), ...(checked.look.pageCount > 0 ? { pageCount: checked.look.pageCount } : {}), ...(checked.look.pageCount > 0 ? { pageCount: checked.look.pageCount } : {}), ...(checked.look.pageCount > 0 ? { pageCount: checked.look.pageCount } : {}), ...(profile.documentClass ? { classification: profile.documentClass, classificationSource: 'detected' as const, ...(profile.documentClass === 'mixed' ? { pageClasses: profile.pageClasses } : {}) } : {}), createdBy: caller.userId, sourceLocation: input.sourceLocation, batchId: input.batchId, ...(verdict.kind === 'version' ? { originalId: verdict.originalId, version: verdict.version } : {}) });
    } catch (e) {
      await this.storage.removeMany(repairedStorageKey ? [storageKey, repairedStorageKey] : [storageKey]);
      throw e;
    }
    if (reasons.length) {
      await this.audit.write({ actorId: caller.userId, action: 'document.quarantined', tenantId: caller.tenantId, result: 'success', targetId: id, detail: { reasons } });
      return { document: row, jobId: '', quarantined: true, ...(verdict.kind === 'none' ? {} : { duplicateOf: verdict.duplicateOf }), linked: false };
    }
    let started: { jobId: string };
    try {
      started = await this.jobs.start(caller, id, ok.profile, key);
    } catch (e) {
      await this.audit.write({ actorId: caller.userId, action: 'document.queue_failed', tenantId: caller.tenantId, result: 'failure', targetId: id, detail: { code: (e as Error).message } });
      throw e;
    }
    const queued = (await this.repo.markQueued(caller.tenantId, id, started.jobId)) ?? row;
    await this.audit.write({ actorId: caller.userId, action: 'document.uploaded', tenantId: caller.tenantId, result: 'success', targetId: id, detail: { size_bytes: queued.sizeBytes, profile: ok.profile, job_id: started.jobId, pages: checked.look.pageCount, ...(profile.documentClass ? { classification: profile.documentClass } : {}), ...(protectedFile ? { opened_protected_file: true } : {}), ...(checked.look.version ? { pdf_version: checked.look.version } : {}), ...(input.sourceLocation ? { source: input.sourceLocation } : {}), ...(verdict.kind === 'none' ? {} : { duplicate_of: verdict.duplicateOf }) } });
    return { document: queued, jobId: started.jobId, ...(verdict.kind === 'none' ? {} : { duplicateOf: verdict.duplicateOf }), linked: false };
  }
}
