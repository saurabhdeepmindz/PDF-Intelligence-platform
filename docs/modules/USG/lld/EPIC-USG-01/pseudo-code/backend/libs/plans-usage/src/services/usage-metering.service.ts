/**
 * @file    usage-metering.service.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Holds the business rules of usage metering. In plain words: the platform counts documents, pages, text recognition pages, AI tokens, storage and calls for each tenant; every count comes from a named source and the same source is never counted twice; a platform administrator reads the whole platform or one tenant, a tenant administrator only its own.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/services/usage-metering.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-004
 * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-PADM-16-04, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
 * @contract API-USG-06
 * @subtask  ST-USG01-004-BE-02
 */


import type { FieldProblem, RequestValidator } from '@pdf/security';
import type { AuditPort, Caller } from '@pdf/tenancy';
import { METERING_RULES, periodOf, summaryLines } from '../metering-rules';
import type { Metric, MetricLine, SourceType } from '../metering-rules';
import type { EffectiveLimit } from '../quota-rules';
import type { UsageMeteringRepository } from '../repositories/usage-metering';

export interface UsageSummaryView { scope: 'platform' | 'tenant'; tenantId?: string; period: { label: string; from: Date; to: Date }; metrics: MetricLine[]; records?: number; generatedAt: Date }
export interface UsageEntryInput { tenantId: string; metric: Metric; quantity: number; sourceType: SourceType; sourceId: string; occurredAt?: Date }
/** What the summary needs of the quota service: the limits that count for a tenant. */
export interface LimitsPort { limitsFor(tenantId: string): Promise<EffectiveLimit[]> }
/** What the workers and the intake call to count something. */
export interface UsageRecorderPort { record(entry: UsageEntryInput): Promise<'counted' | 'duplicate'> }

/**
 * UsageMeteringService
 * Holds the business rules of the story.
 * In plain words: `record` is called by the workers and the intake, never over HTTP; a record names its source (a job, a document, a call), so a job run again after a fault is not counted twice;
 * `getUsageSummary` adds the records of a month and sets them against the limits of the tenant.
 *
 * @rtm      epic EPIC-USG-01; stories US-USG01-004; workflows W29, W30; frd FR-181; contracts API-USG-06
 * @story    US-USG01-004
 * @contract API-USG-06
 * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-PADM-16-04, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
 * @owasp   A01 AC-SEC-PADM-16-01
 * @owasp   A01 AC-SEC-PADM-16-02
 * @owasp   A03 AC-SEC-PADM-16-03
 * @owasp   A09 AC-SEC-PADM-16-04
 */
export class UsageMeteringService implements UsageRecorderPort {
  constructor(
    private readonly repo: UsageMeteringRepository,
    private readonly limits: LimitsPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  /**
   * Count something for a tenant.
   * In plain words: a whole number of a measure, with the kind and name of the source; the same source for the same measure is counted once.
   *
   * @contract API-USG-06
   * @ac       AC-SEC-PADM-16-03
   */
  async record(entry: UsageEntryInput): Promise<'counted' | 'duplicate'> {
    const v = this.validator.validate(METERING_RULES.record, { tenant_id: entry.tenantId, metric: entry.metric, quantity: entry.quantity, source_type: entry.sourceType, source_id: entry.sourceId }) as { tenant_id: string; metric: Metric; quantity: number; source_type: SourceType; source_id: string };
    return (await this.repo.add({ tenantId: v.tenant_id, metric: v.metric, quantity: v.quantity, sourceType: v.source_type, sourceId: v.source_id, occurredAt: entry.occurredAt ?? this.clock() })) ? 'counted' : 'duplicate';
  }

  /**
   * Read usage against the quota.
   * In plain words: the use of one month for each measure; for one tenant also the limit and whether the use is within it; the platform administrator without a tenant sees the totals of the whole platform.
   *
   * @contract API-USG-06
   * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
   */
  async getUsageSummary(caller: Caller, query: unknown): Promise<UsageSummaryView> {
    if (caller.role !== 'A3' && caller.role !== 'A4') await this.refuse(caller, 'FORBIDDEN');
    const q = await this.checked(caller, () => this.validator.validate(METERING_RULES.summary, query) as { period?: string; tenant_id?: string });
    const now = this.clock();
    const period = periodOf(q.period, now);
    if (caller.role === 'A4' && q.tenant_id !== undefined && q.tenant_id !== caller.tenantId) return this.refuse(caller, 'NOT_FOUND', q.tenant_id);
    const tenantId = caller.role === 'A4' ? caller.tenantId : q.tenant_id;
    if (tenantId === undefined) return { scope: 'platform', period, metrics: summaryLines(await this.repo.totals({ from: period.from, to: period.to })), generatedAt: now };
    if (!(await this.repo.tenantExists(tenantId))) return this.refuse(caller, 'NOT_FOUND', tenantId);
    const [totals, limits, records] = await Promise.all([this.repo.totals({ tenantId, from: period.from, to: period.to }), this.limits.limitsFor(tenantId), this.repo.countRecords({ tenantId, from: period.from, to: period.to })]);
    return { scope: 'tenant', tenantId, period, metrics: summaryLines(totals, limits), records, generatedAt: now };
  }

  private async refuse(caller: Caller, code: string, tenantId?: string): Promise<never> {
    await this.audit.write({ actorId: caller.userId, action: 'usage.refused', tenantId: caller.tenantId, result: 'refused', detail: { code, ...(tenantId ? { tenant_id: tenantId } : {}) } });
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
}
