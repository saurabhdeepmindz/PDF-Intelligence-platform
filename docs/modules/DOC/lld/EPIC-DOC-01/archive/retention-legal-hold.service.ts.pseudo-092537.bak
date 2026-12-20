/**
 * @file    retention-legal-hold.service.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The business rules of retention and legal hold. In plain words: a person places or releases a hold on a document; a document on hold is never removed; documents whose retention period has ended are listed ahead of time for review and are purged by a scheduled run; every hold, release and purge is written to the audit record.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/services/retention-legal-hold.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-008
 * @ac       AC-DOC-24, AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-15, API-DOC-16
 * @subtask  ST-DOC01-008-BE-02
 */


import type { RequestValidator } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import type { DocumentStoragePort, TenantStatusPort } from '../document-ports';
import { HOLD_ROLES, PURGE_BATCH, RETENTION_RULES, purgeCutoff, purgeDate } from '../policies/retention-legal-hold.policy';
import type { HoldRow, RetentionLegalHoldRepository } from '../repositories/retention-legal-hold';

const CLOSED = new Set(['deleting', 'removed']);
/** How long the tenant keeps documents. {blue}From the tenant settings (document_retention_years, default 7); KCHSL to confirm.{/blue} */
export interface RetentionSettingPort { of(tenantId: string): Promise<{ documentYears: number }> }
export interface HoldView { documentId: string; held: boolean; reason?: string; placedBy?: string; placedAt?: Date }
export interface DueView { documentId: string; title: string; storedAt: Date; purgeOn: Date }
export interface PurgeReport { purged: number; kept: number; fileFailures: number }
const viewOf = (r: HoldRow): HoldView => ({ documentId: r.documentId, held: r.held, ...(r.reason ? { reason: r.reason } : {}), ...(r.by ? { placedBy: r.by } : {}), ...(r.at ? { placedAt: r.at } : {}) });

/**
 * RetentionLegalHoldService
 * Holds the business rules of the story.
 * In plain words: a hold stops every deletion of a document; retention ends a document's life on a known day, and a person can see what is coming first.
 *
 * @rtm      epic EPIC-DOC-01; stories US-DOC01-008; contracts API-DOC-15, API-DOC-16
 * @story    US-DOC01-008
 * @contract API-DOC-15, API-DOC-16
 * @ac       AC-DOC-24, AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @owasp   A01 AC-SEC-DOC-01
 * @owasp   A03 AC-SEC-DOC-02
 * @owasp   A09 AC-SEC-DOC-04
 */
export class RetentionLegalHoldService {
  constructor(
    private readonly repo: RetentionLegalHoldRepository,
    private readonly tenants: TenantStatusPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly retention: RetentionSettingPort,
    private readonly storage: Pick<DocumentStoragePort, 'removeMany'>,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /** @contract API-DOC-15 @ac AC-DOC-26 Places a legal hold; a second request keeps the first hold and has no second effect. */
  async placeLegalHold(caller: Caller, params: unknown, body: unknown): Promise<HoldView> {
    await this.allowed(caller, 'hold');
    const p = await this.checked(caller, 'hold', () => this.validator.validate(RETENTION_RULES.path, params) as { document_id: string });
    const b = await this.checked(caller, 'hold', () => this.validator.validate(RETENTION_RULES.hold, body ?? {}) as { reason?: string });
    const done = await this.repo.place(caller.tenantId, p.document_id, caller.userId, b.reason, this.clock());
    if (!done) throw await this.refused(caller, 'NOT_FOUND', 'hold');
    if (done.changed) await this.audit.write({ actorId: caller.userId, action: 'document.legal_hold_placed', tenantId: caller.tenantId, result: 'success', targetId: p.document_id, detail: { ...(b.reason ? { reason: b.reason } : {}) } });
    return viewOf(done.row);
  }

  /** @contract API-DOC-16 @ac AC-DOC-26 Releases a legal hold; a document with no hold is left as it is. */
  async releaseLegalHold(caller: Caller, params: unknown): Promise<void> {
    await this.allowed(caller, 'release');
    const p = await this.checked(caller, 'release', () => this.validator.validate(RETENTION_RULES.path, params) as { document_id: string });
    const done = await this.repo.release(caller.tenantId, p.document_id);
    if (!done) throw await this.refused(caller, 'NOT_FOUND', 'release');
    if (done.changed) await this.audit.write({ actorId: caller.userId, action: 'document.legal_hold_released', tenantId: caller.tenantId, result: 'success', targetId: p.document_id, detail: {} });
  }

  /** @ac AC-DOC-25 The documents due for purge now, or within the days given, so that a person can review them first. A platform rule: the contract has no route for it yet. */
  async listDueForPurge(caller: Caller, query?: unknown): Promise<DueView[]> {
    await this.allowed(caller, 'due');
    const q = await this.checked(caller, 'due', () => this.validator.validate(RETENTION_RULES.due, query ?? {}) as { within_days?: number });
    const { documentYears } = await this.retention.of(caller.tenantId);
    const rows = await this.repo.due(caller.tenantId, purgeCutoff(this.clock(), documentYears, q.within_days ?? 0), PURGE_BATCH);
    return rows.map((r) => ({ documentId: r.id, title: r.title, storedAt: r.createdAt, purgeOn: purgeDate(r.createdAt, documentYears) }));
  }

  /** @ac AC-DOC-24, AC-DOC-27 One scheduled run: removes the documents whose retention has ended and that are not on hold, with their files; each purge is audited. */
  async purgeDue(tenantId: string): Promise<PurgeReport> {
    const { documentYears } = await this.retention.of(tenantId);
    const report: PurgeReport = { purged: 0, kept: 0, fileFailures: 0 };
    for (const d of await this.repo.due(tenantId, purgeCutoff(this.clock(), documentYears), PURGE_BATCH)) {
      if (!(await this.repo.purge(tenantId, d.id))) { report.kept += 1; continue; }
      report.purged += 1;
      await this.audit.write({ actorId: 'system', action: 'document.purged', tenantId, result: 'success', targetId: d.id, detail: { stored_at: d.createdAt.toISOString(), retention_years: documentYears } });
      await this.storage.removeMany(d.storageKeys).catch(async () => {
        report.fileFailures += 1;
        await this.audit.write({ actorId: 'system', action: 'document.purge_files_failed', tenantId, result: 'failure', targetId: d.id, detail: { files: d.storageKeys.length } });
      });
    }
    return report;
  }

  private async allowed(caller: Caller, op: string): Promise<void> {
    if (!HOLD_ROLES.includes(caller.role)) throw await this.refused(caller, 'FORBIDDEN', op);
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) throw await this.refused(caller, 'TRANSITION_REFUSED', op);
  }

  private async checked<T>(caller: Caller, op: string, check: () => T): Promise<T> {
    try { return check(); } catch (e) {
      if ((e as Error).message === 'VALIDATION_FAILED') throw await this.refused(caller, 'VALIDATION_FAILED', op, (e as { fields?: unknown }).fields);
      throw e;
    }
  }

  private async refused(caller: Caller, code: string, operation: string, fields?: unknown): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: `retention_${operation}` } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
