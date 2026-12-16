/**
 * @file    usage-reports-export.service.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Holds the business rules of usage statements and their export. In plain words: a statement is made for each tenant for each closed month and never changes; a correction is a separate adjustment; a platform administrator reads all statements, a tenant administrator its own; an export is started as a job and is a file a billing system can read.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/services/usage-reports-export.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-007
 * @ac       AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-07, API-USG-08
 * @subtask  ST-USG01-007-BE-02
 */


import type { FieldProblem, FieldRule, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller, ExportPort, IdempotencyPort } from '@pdf/tenancy';
import { METERING_RULES, periodOf } from '../metering-rules';
import type { Totals } from '../metering-rules';
import { DEFAULT_STATEMENT_PAGE, STATEMENT_RULES, checkAdjustmentLines, isClosed, linesOf, netOf, renderCsv, renderJson } from '../statement-rules';
import type { AdjustmentLine, ExportFormat, ExportRow, StatementLine } from '../statement-rules';
import type { StatementRecord, UsageReportsExportRepository } from '../repositories/usage-reports-export';
import type { UsageMeteringRepository } from '../repositories/usage-metering';

export interface AdjustmentView { id: string; lines: AdjustmentLine[]; reason: string; issuedAt: Date }
export interface StatementView { id: string; tenantId: string; period: string; lines: StatementLine[]; adjustments: AdjustmentView[]; net: Totals; issuedAt: Date }
export interface UsageExportView { jobId: string; period: string; format: ExportFormat; tenantId?: string; statements: number }
type UsageSource = Pick<UsageMeteringRepository, 'totals' | 'breakdown' | 'tenantsWithRecords'>;

/**
 * UsageReportsExportService
 * Holds the business rules of the story.
 * In plain words: `issueStatements` (a scheduled job) makes the statement of each tenant that had use in a closed month, once; `listStatements` and `createUsageExport` answer the platform administrator for all tenants and a tenant administrator for its own;
 * `addAdjustment` records a correction next to a statement without touching it; `buildExport` makes the file for the job that was started.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-007; workflows W29, W30; frd FR-184; contracts API-USG-07, API-USG-08
 * @story    US-USG01-007
 * @contract API-USG-07, API-USG-08
 * @ac       AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @owasp   A01 AC-SEC-USG-01
 * @owasp   A03 AC-SEC-USG-02
 * @owasp   A04 AC-SEC-USG-03
 * @owasp   A09 AC-SEC-USG-04
 */
export class UsageReportsExportService {
  constructor(
    private readonly repo: UsageReportsExportRepository,
    private readonly usage: UsageSource,
    private readonly exports: ExportPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly idempotency: IdempotencyPort,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /**
   * List usage statements.
   * In plain words: newest month first, each with its adjustments and what the two amount to; a tenant administrator sees only its own tenant.
   *
   * @contract API-USG-07
   * @ac       AC-USG-06, AC-SEC-USG-01
   */
  async listStatements(caller: Caller, query: unknown): Promise<{ items: StatementView[]; nextCursor?: string }> {
    const q = await this.begin(caller, STATEMENT_RULES.list, query) as { limit?: number; cursor?: string; period?: string; tenant_id?: string };
    const tenantId = await this.scope(caller, q.tenant_id);
    const page = await this.repo.list({ tenantId, period: q.period, limit: q.limit ?? DEFAULT_STATEMENT_PAGE, cursor: q.cursor });
    return { items: page.items.map((s) => this.view(s)), nextCursor: page.nextCursor };
  }

  /**
   * Export usage.
   * In plain words: starts a job that makes the file of the statements (and adjustments) of one month, as csv or json; a month with no statement is refused; a repeat with the same key starts one job.
   *
   * @contract API-USG-08
   * @ac       AC-USG-07, AC-SEC-USG-02, AC-SEC-USG-04
   */
  async createUsageExport(caller: Caller, input: unknown, key?: string): Promise<UsageExportView> {
    const q = await this.begin(caller, STATEMENT_RULES.export, input) as { period: string; format?: ExportFormat; tenant_id?: string };
    const tenantId = await this.scope(caller, q.tenant_id);
    const format = q.format ?? 'csv';
    return this.once(caller, `export:${tenantId ?? 'all'}:${q.period}:${format}`, key, async () => {
      const found = await this.repo.forExport({ tenantId, period: q.period });
      if (found.length === 0) return this.refuse(caller, 'NO_STATEMENTS', tenantId);
      const job = await this.exports.enqueue(tenantId ?? 'platform', caller.userId, `usage-statements:${q.period}:${format}`);
      await this.audit.write({ actorId: caller.userId, action: 'usage.export_requested', tenantId: tenantId ?? caller.tenantId, result: 'success', detail: { period: q.period, format, tenant_id: tenantId ?? null, statements: found.length } });
      return { jobId: job.jobId, period: q.period, format, tenantId, statements: found.length };
    });
  }

  /**
   * Make the file of an export (called by the worker that runs the export job).
   * In plain words: one row for each measure of each statement and each adjustment of the month.
   *
   * @contract API-USG-08
   * @ac       AC-USG-07
   */
  async buildExport(o: { tenantId?: string; period: string; format: ExportFormat }): Promise<string> {
    const rows: ExportRow[] = [];
    for (const s of await this.repo.forExport({ tenantId: o.tenantId, period: o.period })) {
      for (const l of s.lines) rows.push({ tenantId: s.tenantId, period: s.period, metric: l.metric, quantity: l.quantity, kind: 'statement' });
      for (const a of s.adjustments) for (const l of a.lines) rows.push({ tenantId: s.tenantId, period: s.period, metric: l.metric, quantity: l.quantity, kind: 'adjustment', reason: a.reason });
    }
    return o.format === 'json' ? renderJson(rows) : renderCsv(rows);
  }

  /**
   * Make the statements of a closed month (called by a scheduled job).
   * In plain words: one statement for each tenant that had use; a tenant that has its statement already is skipped, so a second run changes nothing; an open month is refused.
   *
   * @contract API-USG-07
   * @ac       AC-USG-06
   */
  async issueStatements(period: string): Promise<{ issued: number; skipped: number }> {
    if (!METERING_RULES.summary.period.pattern?.test(period) || !isClosed(period, this.clock())) throw new Error('PERIOD_OPEN');
    const { from, to } = periodOf(period, this.clock());
    let issued = 0;
    let skipped = 0;
    for (const tenantId of await this.usage.tenantsWithRecords({ from, to })) {
      const lines = linesOf(await this.usage.totals({ tenantId, from, to }), await this.usage.breakdown({ tenantId, from, to }));
      if (lines.length === 0) continue;
      const made = await this.repo.inTransaction((tx) => this.repo.issue(tx, { tenantId, period, lines, actorId: 'system' }));
      if (made) issued += 1; else skipped += 1;
    }
    await this.audit.write({ actorId: 'system', action: 'usage.statements_issued', tenantId: 'platform', result: 'success', detail: { period, issued, skipped } });
    return { issued, skipped };
  }

  /**
   * Correct an issued statement.
   * In plain words: the statement stays as it was; the correction is a new adjustment with plus or minus amounts and a reason.
   *
   * @contract API-USG-11
   * @ac       AC-USG-10, AC-SEC-USG-04
   */
  async addAdjustment(caller: Caller, statementId: string, input: unknown, key?: string): Promise<StatementView> {
    if (caller.role !== 'A3') await this.refuse(caller, 'FORBIDDEN');
    return this.once(caller, 'adjust:' + statementId, key, () => this.applyAdjustment(caller, statementId, input));
  }

  private async applyAdjustment(caller: Caller, statementId: string, input: unknown): Promise<StatementView> {
    const body = input as { lines?: unknown; reason?: unknown };
    const v = await this.checked(caller, () => {
      const plain = typeof body === 'object' && body !== null && !Array.isArray(body);
      const rest = { ...(plain ? body : {}) } as Record<string, unknown>;
      delete rest.lines;
      const head = this.validator.validate(STATEMENT_RULES.adjust, plain ? { ...rest, statement_id: statementId } : input) as { statement_id: string; reason: string };
      return { ...head, lines: checkAdjustmentLines(body?.lines) };
    });
    const saved = await this.repo.inTransaction(async (tx) => {
      const found = await this.repo.find(v.statement_id, tx);
      if (!found) return this.refuse(caller, 'STATEMENT_NOT_FOUND');
      await this.repo.addAdjustment(tx, { statementId: v.statement_id, lines: v.lines, reason: v.reason, actorId: caller.userId });
      await this.audit.write({ actorId: caller.userId, action: 'usage.adjusted', tenantId: found.tenantId, result: 'success', detail: { statement_id: v.statement_id, measures: v.lines.map((l) => l.metric) } });
      return (await this.repo.find(v.statement_id, tx)) as StatementRecord;
    });
    return this.view(saved);
  }

  private view(s: StatementRecord): StatementView {
    return { id: s.id, tenantId: s.tenantId, period: s.period, lines: s.lines, adjustments: s.adjustments.map((a) => ({ id: a.id, lines: a.lines, reason: a.reason, issuedAt: a.issuedAt })), net: netOf(s.lines, s.adjustments.map((a) => a.lines)), issuedAt: s.issuedAt };
  }

  /** Who may call, and the checked fields. */
  private async begin(caller: Caller, rules: Readonly<Record<string, FieldRule>>, input: unknown): Promise<unknown> {
    if (caller.role !== 'A3' && caller.role !== 'A4') await this.refuse(caller, 'FORBIDDEN');
    return this.checked(caller, () => this.validator.validate(rules, input));
  }

  /** The tenant a call reaches: a tenant administrator its own only; the platform administrator the one it names, or all. */
  private async scope(caller: Caller, named: string | undefined): Promise<string | undefined> {
    if (caller.role === 'A4') {
      if (named !== undefined && named !== caller.tenantId) return this.refuse(caller, 'NOT_FOUND', named);
      return caller.tenantId;
    }
    if (named !== undefined && !(await this.repo.tenantExists(named))) return this.refuse(caller, 'NOT_FOUND', named);
    return named;
  }

  private async refuse(caller: Caller, code: string, subject?: unknown): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'usage.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, ...(typeof subject === 'string' ? { tenant_id: subject } : {}) } });
    throw new Error(code);
  }

  private async checked<T>(caller: Caller, check: () => T | Promise<T>): Promise<T> {
    try {
      return await check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.audit.write({ actorId: caller.userId, action: 'usage.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: (e as Error).message, fields: fields?.map((f) => f.field) } });
      throw e;
    }
  }

  private once<T>(caller: Caller, scope: string, key: string | undefined, run: () => Promise<T>): Promise<T> {
    return key ? this.idempotency.intercept(caller.tenantId, `${caller.userId}:${scope}:${key}`, run) : run();
  }
}
