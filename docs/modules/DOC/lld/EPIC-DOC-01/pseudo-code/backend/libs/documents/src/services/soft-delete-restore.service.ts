/**
 * @file    soft-delete-restore.service.ts
 * @module  EPIC-DOC-01 Documents, versions and retention
 *
 * @description
 * The business rules of the recycle bin. In plain words: a deleted document waits in the bin and is hidden from every list; it can be restored, in the state it had, until the tenant's restore window ends; after that a scheduled clean-up may remove it for good, never while a legal hold stands.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/libs/documents/src/services/soft-delete-restore.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-DOC01-009
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @contract API-DOC-10
 * @subtask  ST-DOC01-009-BE-02
 */


import type { RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, IdempotencyPort } from '@pdf/tenancy';
import type { DocumentStoragePort, TenantStatusPort } from '../document-ports';
import { BIN_BATCH, BIN_PAGE, RESTORE_RULES, expiryCutoff, restoreDeadline, stateAfterRestore, withinWindow } from '../policies/soft-delete-restore.policy';
import type { LifecycleState } from '../policies/document-lifecycle-states.policy';
import type { RetentionLegalHoldRepository } from '../repositories/retention-legal-hold';
import type { SoftDeleteRestoreRepository } from '../repositories/soft-delete-restore';

const ROLES = new Set(['A1', 'A2', 'A4']);
const CLOSED = new Set(['deleting', 'removed']);
/** How many days after a delete a document can be restored. {blue}From the tenant settings (restore_window_days, default 30); KCHSL to confirm.{/blue} */
export interface RestoreWindowPort { of(tenantId: string): Promise<{ days: number }> }
export interface RestoredView { documentId: string; lifecycleState: LifecycleState; restoredAt: Date }
export interface BinView { documentId: string; title: string; deletedAt: Date; restorableUntil: Date; before?: LifecycleState }
export interface BinCleanReport { removed: number; kept: number; fileFailures: number }

/**
 * SoftDeleteRestoreService
 * Holds the business rules of the story.
 * In plain words: nothing is removed at once; a delete puts the document in the recycle bin and a restore brings it back within the window.
 *
 * @rtm      epic EPIC-DOC-01; stories US-DOC01-009; contracts API-DOC-10
 * @story    US-DOC01-009
 * @contract API-DOC-10
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-DOC-01, AC-SEC-DOC-02, AC-SEC-DOC-04
 * @owasp   A01 AC-SEC-DOC-01
 * @owasp   A03 AC-SEC-DOC-02
 * @owasp   A09 AC-SEC-DOC-04
 */
export class SoftDeleteRestoreService {
  constructor(
    private readonly repo: SoftDeleteRestoreRepository,
    private readonly retention: Pick<RetentionLegalHoldRepository, 'purge'>,
    private readonly tenants: TenantStatusPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly window: RestoreWindowPort,
    private readonly storage: Pick<DocumentStoragePort, 'removeMany'>,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /** @contract API-DOC-10 @ac AC-DOC-25 Restores a deleted document in the state it had; refused when the restore window has ended. */
  async restoreDocument(caller: Caller, params: unknown, body: unknown, key?: string): Promise<RestoredView> {
    await this.allowed(caller, 'restore');
    const p = await this.checked(caller, 'restore', () => this.validator.validate(RESTORE_RULES.path, params) as { document_id: string });
    const b = await this.checked(caller, 'restore', () => this.validator.validate(RESTORE_RULES.restore, body ?? {}) as { comment?: string });
    const run = async (): Promise<RestoredView> => {
      const found = await this.repo.find(caller.tenantId, p.document_id);
      if (!found) throw await this.refused(caller, 'NOT_FOUND', 'restore');
      const { days } = await this.window.of(caller.tenantId);
      if (!withinWindow(found.deletedAt, days, this.clock())) throw await this.refused(caller, 'RESTORE_WINDOW_OVER', 'restore');
      const to = stateAfterRestore(found.before);
      const event = await this.repo.restore(caller.tenantId, p.document_id, to, caller.userId, b.comment);
      if (!event) throw await this.refused(caller, 'NOT_FOUND', 'restore');
      await this.audit.write({ actorId: caller.userId, action: 'document.restored', tenantId: caller.tenantId, result: 'success', targetId: p.document_id, detail: { to, deleted_at: found.deletedAt.toISOString(), ...(b.comment ? { comment: b.comment } : {}) } });
      return { documentId: p.document_id, lifecycleState: to, restoredAt: event.at };
    };
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:restore:${p.document_id}:${key}`, run) : run();
  }

  /** @ac AC-DOC-26 The recycle-bin view: the deleted documents with the day until which each can be restored. A platform rule: the contract has no route for it yet. */
  async listRecycleBin(caller: Caller): Promise<BinView[]> {
    await this.allowed(caller, 'bin');
    const { days } = await this.window.of(caller.tenantId);
    return (await this.repo.binned(caller.tenantId, BIN_PAGE)).map((d) => ({ documentId: d.id, title: d.title, deletedAt: d.deletedAt, restorableUntil: restoreDeadline(d.deletedAt, days), ...(d.before ? { before: d.before } : {}) }));
  }

  /** @ac AC-DOC-27 One scheduled clean-up: removes the deleted documents whose restore window has ended, with their files, never one on legal hold; each removal is audited. */
  async cleanRecycleBin(tenantId: string): Promise<BinCleanReport> {
    const { days } = await this.window.of(tenantId);
    const report: BinCleanReport = { removed: 0, kept: 0, fileFailures: 0 };
    for (const d of await this.repo.expired(tenantId, expiryCutoff(this.clock(), days), BIN_BATCH)) {
      if (!(await this.retention.purge(tenantId, d.id))) { report.kept += 1; continue; }
      report.removed += 1;
      await this.audit.write({ actorId: 'system', action: 'document.purged', tenantId, result: 'success', targetId: d.id, detail: { from: 'recycle_bin', window_days: days } });
      await this.storage.removeMany(d.storageKeys).catch(async () => {
        report.fileFailures += 1;
        await this.audit.write({ actorId: 'system', action: 'document.purge_files_failed', tenantId, result: 'failure', targetId: d.id, detail: { files: d.storageKeys.length } });
      });
    }
    return report;
  }

  private async allowed(caller: Caller, op: string): Promise<void> {
    if (!ROLES.has(caller.role)) throw await this.refused(caller, 'FORBIDDEN', op);
    if (CLOSED.has((await this.tenants.statusOf(caller.tenantId)) ?? 'removed')) throw await this.refused(caller, 'TRANSITION_REFUSED', op);
  }

  private async checked<T>(caller: Caller, op: string, check: () => T): Promise<T> {
    try { return check(); } catch (e) {
      if ((e as Error).message === 'VALIDATION_FAILED') throw await this.refused(caller, 'VALIDATION_FAILED', op, (e as { fields?: unknown }).fields);
      throw e;
    }
  }

  private async refused(caller: Caller, code: string, operation: string, fields?: unknown): Promise<Error> {
    await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, operation: `bin_${operation}` } });
    return fields ? Object.assign(new Error(code), { fields }) : new Error(code);
  }
}
