/**
 * @file    audit-trail.service.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * Rules of the audit trail search and export. In plain words: the platform administrator reads the trail of every tenant or one, a tenant administrator only its own; every search and export is itself written to the trail; an export starts one job and a repeated key starts no second one.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/libs/audit-analytics/src/services/audit-trail.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AUD01-004
 * @ac       AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03, AC-SEC-PADM-18-04, AC-SEC-PADM-18-05, AC-SEC-TADM-18-01, AC-SEC-TADM-18-02, AC-SEC-TADM-18-03, AC-SEC-TADM-18-04, AC-SEC-TADM-18-05
 * @contract API-AUD-01, API-AUD-02
 * @subtask  ST-AUD01-004-BE-02
 */


import type { FieldProblem, FieldRule } from '@pdf/security';
import { AUDIT_RULES, DEFAULT_AUDIT_PAGE, MAX_EXPORT_ROWS, renderAuditCsv, renderAuditJson, timeRange } from '../audit-trail-rules';
import type { AuditExportFormat, AuditFilter } from '../audit-trail-rules';
import type { AuditTrailRepository, StoredAuditEvent } from '../repositories/audit-trail';
import type { AuditEntryInput } from './audit-writer.service';

/** The caller as the guard describes it; kept local so that this library depends on nothing above it. */
export interface TrailCaller { userId: string; tenantId: string; role: string }
export interface TrailValidator { validate(rules: Readonly<Record<string, FieldRule>>, input: unknown): unknown }
export interface TrailAudit { write(entry: AuditEntryInput): Promise<void> }
export interface TrailExports { enqueue(tenantId: string, requestedBy: string, scope: string): Promise<{ jobId: string }> }
export interface TrailIdempotency { intercept<T>(tenantId: string, key: string, run: () => Promise<T>): Promise<T> }

export interface AuditEventView { id: string; tenantId: string; actorId: string; action: string; result: string; targetId?: string; detail?: Record<string, unknown>; at: Date; hash: string }
export interface AuditExportView { jobId: string; format: AuditExportFormat; tenantId?: string; events: number }
type Query = { limit?: number; cursor?: string; tenant_id?: string; actor_id?: string; action?: string; result?: string; target_id?: string; from?: string; to?: string; format?: AuditExportFormat };

/**
 * AuditTrailService
 * Holds the business rules of the story.
 * In plain words: `searchAuditEvents` reads the trail newest first in pages; `createAuditExport` starts a job that makes the file; `buildExport` is what the job runs.
 *
 * @rtm      epic EPIC-AUD-01; stories US-AUD01-004; workflows W31; frd FR-186.1 to FR-186.5; contracts API-AUD-01, API-AUD-02
 * @story    US-AUD01-004
 * @contract API-AUD-01, API-AUD-02
 * @ac       AC-SEC-PADM-18-01 to 05, AC-SEC-TADM-18-01 to 05
 * @owasp   A01 AC-SEC-PADM-18-01
 * @owasp   A01 AC-SEC-PADM-18-02
 * @owasp   A03 AC-SEC-PADM-18-03
 * @owasp   A09 AC-SEC-PADM-18-04
 * @owasp   A04 AC-SEC-PADM-18-05
 */
export class AuditTrailService {
  constructor(
    private readonly repo: AuditTrailRepository,
    private readonly exports: TrailExports,
    private readonly validator: TrailValidator,
    private readonly audit: TrailAudit,
    private readonly idempotency: TrailIdempotency,
  ) {}

  /**
   * Search audit events.
   * In plain words: newest line first, filtered by person, item, action, result and time; a tenant administrator sees only its own tenant.
   *
   * @contract API-AUD-01
   * @ac       AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03
   */
  async searchAuditEvents(caller: TrailCaller, query: unknown): Promise<{ items: AuditEventView[]; nextCursor?: string }> {
    const q = await this.begin(caller, AUDIT_RULES.search, query) as Query;
    const filter = await this.filterOf(caller, q);
    const page = await this.repo.search({ ...filter, limit: q.limit ?? DEFAULT_AUDIT_PAGE, cursor: q.cursor });
    await this.audit.write({ actorId: caller.userId, action: 'audit.searched', tenantId: caller.tenantId, result: 'success', detail: { tenant_id: filter.tenantId ?? null, returned: page.items.length } });
    return { items: page.items.map(view), nextCursor: page.nextCursor };
  }

  /**
   * Create audit export.
   * In plain words: starts a job that makes the file of the lines a search names, as csv or json; a repeat with the same key starts one job.
   *
   * @contract API-AUD-02
   * @ac       AC-SEC-PADM-18-04, AC-SEC-PADM-18-05
   */
  async createAuditExport(caller: TrailCaller, input: unknown, key?: string): Promise<AuditExportView> {
    const q = await this.begin(caller, AUDIT_RULES.export, input) as Query;
    const filter = await this.filterOf(caller, q);
    const format = q.format ?? 'csv';
    return this.once(caller, `export:${JSON.stringify([filter, format])}`, key, async () => {
      const events = (await this.repo.forExport(filter, MAX_EXPORT_ROWS)).length;
      const job = await this.exports.enqueue(filter.tenantId ?? 'platform', caller.userId, `audit-events:${JSON.stringify([filter, format])}`);
      await this.audit.write({ actorId: caller.userId, action: 'audit.export_requested', tenantId: caller.tenantId, result: 'success', detail: { tenant_id: filter.tenantId ?? null, format, events } });
      return { jobId: job.jobId, format, tenantId: filter.tenantId, events };
    });
  }

  /**
   * Make the file of an export (called by the worker that runs the export job).
   * In plain words: one row for each line of the trail the filter names, oldest first.
   *
   * @contract API-AUD-02
   */
  async buildExport(filter: AuditFilter, format: AuditExportFormat): Promise<string> {
    const rows = await this.repo.forExport(filter, MAX_EXPORT_ROWS);
    return format === 'json' ? renderAuditJson(rows) : renderAuditCsv(rows);
  }

  /** The filter of a call: a tenant administrator is held to its own tenant; the platform administrator may name one. */
  private async filterOf(caller: TrailCaller, q: Query): Promise<AuditFilter> {
    let range: { fromMs?: number; toMs?: number };
    try { range = timeRange(q); } catch (e) { return this.failed(caller, e); }
    let tenantId: string | undefined;
    if (caller.role === 'A4') {
      if (q.tenant_id !== undefined && q.tenant_id !== caller.tenantId) return this.refuse(caller, 'NOT_FOUND');
      tenantId = caller.tenantId;
    } else if (q.tenant_id !== undefined) {
      if (!(await this.repo.tenantExists(q.tenant_id))) return this.refuse(caller, 'NOT_FOUND');
      tenantId = q.tenant_id;
    }
    return { tenantId, actorId: q.actor_id, action: q.action, result: q.result, targetId: q.target_id, ...range };
  }

  private async begin(caller: TrailCaller, rules: Readonly<Record<string, FieldRule>>, input: unknown): Promise<unknown> {
    if (caller.role !== 'A3' && caller.role !== 'A4') await this.refuse(caller, 'FORBIDDEN');
    try { return this.validator.validate(rules, input); } catch (e) { return this.failed(caller, e); }
  }

  private async failed(caller: TrailCaller, e: unknown): Promise<never> {
    const fields = (e as { fields?: FieldProblem[] }).fields;
    await this.audit.write({ actorId: caller.userId, action: 'audit.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
    throw e;
  }

  private async refuse(caller: TrailCaller, code: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'audit.refused', tenantId: caller.tenantId, result: 'refused', detail: { code } });
    throw new Error(code);
  }

  private once<T>(caller: TrailCaller, scope: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:${scope}:${key}`, run) : run();
  }
}

const view = (e: StoredAuditEvent): AuditEventView => ({ id: e.id, tenantId: e.tenantId, actorId: e.actorId, action: e.action, result: e.result, targetId: e.targetId, detail: e.detail, at: new Date(e.at), hash: e.hash });
