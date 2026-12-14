/**
 * @file    token-cost-tracking.service.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * Holds the business rules of token and cost tracking. In plain words: every AI call is recorded once with its tokens and its cost from the price valid on that day; figures are totalled by call, document, tenant or feature; the platform administrator reads them; the cost is passed to usage metering.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/services/token-cost-tracking.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-009
 * @ac       AC-AIG-12, AC-AIG-13, AC-SEC-PADM-12-01, AC-SEC-PADM-12-02, AC-SEC-PADM-12-03, AC-SEC-PADM-12-04
 * @contract API-AIG-11
 * @subtask  ST-AIG01-009-BE-02
 */


import type { AuditEntryInput } from '@pdf/audit-analytics';
import type { FieldProblem, RequestValidator } from '@pdf/security';
import { CALL_RULES, CURRENCY, MAX_GROUPS, PRICE_RULES, checkCostQuery, costMicro } from '../ai-cost-rules';
import type { CostGroupBy } from '../ai-cost-rules';
import type { MultiProviderSupportRepository } from '../repositories/multi-provider-support';
import type { CallRecord, CostGroup, CostTotals, PriceRecord, TokenCostTrackingRepository } from '../repositories/token-cost-tracking';
import { PLATFORM_ADMIN } from './tenant-onboarding.types';
import type { AuditPort, Caller } from './tenant-onboarding.types';

/** Where the cost goes for quotas and statements (FR-172.4). The usage module supplies it. */
export interface UsageMeteringPort { addAiUsage(tenantId: string, usage: { sourceRef: string; tokens: number; costMicro: number; currency: string }): Promise<void> }
export interface CostView { groupBy: CostGroupBy; currency: string; totals: CostTotals; groups: CostGroup[]; calls: CallRecord[]; nextCursor?: string; truncated: boolean }
export interface CallEntry {
  tenantId: string; requestId: string; documentId?: string; feature: string; task: string; providerId: string; model: string; promptId?: string; promptVersion?: number;
  inputTokens: number; outputTokens: number; cached?: boolean; occurredAt?: Date;
}
export interface RecordedCall { costMicro: number; priced: boolean; created: boolean; metered: boolean }

/**
 * TokenCostTrackingService
 * Holds the business rules of the story.
 * In plain words: the call is recorded once per tenant and request; its cost is tokens times the price valid on the day of the call, whole numbers only;
 * a call with no price is recorded as unpriced rather than free-looking; a reused (cached) result costs nothing; only the platform administrator
 * reads the figures; a failure of usage metering never loses the record.
 *
 * @rtm      epic EPIC-AIG-01; stories US-AIG01-009; workflows W26, W27, W34; frd FR-172.1, FR-172.2, FR-172.3, FR-172.4; contracts API-AIG-11
 * @story    US-AIG01-009
 * @contract API-AIG-11
 * @ac       AC-AIG-12, AC-AIG-13, AC-SEC-PADM-12-01, AC-SEC-PADM-12-02, AC-SEC-PADM-12-03, AC-SEC-PADM-12-04
 * @owasp   A01 AC-SEC-PADM-12-01
 * @owasp   A03 AC-SEC-PADM-12-03
 * @owasp   A09 AC-SEC-PADM-12-04
 */
export class TokenCostTrackingService {
  constructor(
    private readonly costs: TokenCostTrackingRepository,
    private readonly providers: MultiProviderSupportRepository,
    private readonly metering: UsageMeteringPort,
    private readonly validator: RequestValidator,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /**
   * Read token use and cost.
   * In plain words: totals for the filter, and the groups (or the calls) behind them; platform administrator only.
   *
   * @contract API-AIG-11
   * @ac       AC-AIG-12, AC-SEC-PADM-12-01, AC-SEC-PADM-12-03
   */
  async getAiCost(caller: Caller, query: unknown): Promise<CostView> {
    if (caller.role !== PLATFORM_ADMIN) await this.refuse(caller, 'FORBIDDEN');
    const q = await this.checked(caller, () => checkCostQuery(this.validator, query, this.now()));
    const filter = { tenantId: q.tenantId, feature: q.feature, documentId: q.documentId, from: q.from, toExclusive: q.toExclusive };
    const totals = await this.costs.totals(filter);
    if (q.groupBy === 'call') {
      const page = await this.costs.listCalls(filter, { limit: q.limit, cursor: q.cursor });
      return { groupBy: q.groupBy, currency: CURRENCY, totals, groups: [], calls: page.items, nextCursor: page.nextCursor, truncated: false };
    }
    const groups = await this.costs.groups(filter, q.groupBy, MAX_GROUPS + 1);
    return { groupBy: q.groupBy, currency: CURRENCY, totals, groups: groups.slice(0, Math.min(q.limit, MAX_GROUPS)), calls: [], truncated: groups.length > Math.min(q.limit, MAX_GROUPS) };
  }

  /**
   * Record one AI call (called by the AI gateway).
   * In plain words: price it from the table at the time of the call, save it once, pass the cost on to usage metering.
   *
   * @ac AC-AIG-12, AC-AIG-13
   */
  async recordCall(entry: CallEntry): Promise<RecordedCall> {
    const { occurredAt, ...rest } = entry;
    const e = this.validator.validate(CALL_RULES, rest) as unknown as Omit<CallEntry, 'occurredAt'>;
    const at = occurredAt ?? this.now();
    const price = e.cached ? undefined : await this.costs.findPrice(e.providerId, e.model, at);
    const cost = e.cached ? 0 : price ? costMicro(e.inputTokens, e.outputTokens, price) : 0;
    const priced = Boolean(e.cached) || price !== undefined;
    const saved = await this.costs.saveCall({ ...e, cached: Boolean(e.cached), costMicro: cost, priced, occurredAt: at });
    if (!saved.created) return { costMicro: saved.record.costMicro, priced: saved.record.priced, created: false, metered: false };
    const metered = await this.metering.addAiUsage(e.tenantId, { sourceRef: e.requestId, tokens: e.inputTokens + e.outputTokens, costMicro: cost, currency: CURRENCY }).then(() => true, () => false);
    return { costMicro: cost, priced, created: true, metered };
  }

  /**
   * Add a price of a model (FR-172.3).
   * In plain words: a new price is a new row with the date from which it applies; earlier prices stay, so earlier costs can be explained.
   *
   * @ac AC-AIG-12
   */
  async addPrice(caller: Caller, input: unknown): Promise<PriceRecord> {
    if (caller.role !== PLATFORM_ADMIN) await this.refuse(caller, 'FORBIDDEN');
    const req = await this.checked(caller, () => this.validator.validate(PRICE_RULES, input) as { providerId: string; model: string; inputPriceMicro: number; outputPriceMicro: number; validFrom: string });
    const validFrom = new Date(req.validFrom);
    const [y, mo, d] = req.validFrom.slice(0, 10).split('-').map(Number);
    const real = new Date(Date.UTC(y, mo - 1, d));
    if (Number.isNaN(validFrom.getTime()) || real.getUTCMonth() !== mo - 1 || real.getUTCDate() !== d) await this.checked(caller, () => { throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'validFrom', problem: 'is not a real time' }] }); });
    if (!(await this.providers.find(req.providerId))) await this.refuse(caller, 'PROVIDER_NOT_FOUND');
    try {
      const made = await this.costs.addPrice({ ...req, validFrom, actorId: caller.userId });
      await this.record(caller, 'ai_price.added', made.id, 'success', { provider_id: req.providerId, model: req.model, valid_from: req.validFrom });
      return made;
    } catch (e) {
      if ((e as Error).message === 'PRICE_EXISTS') await this.refuse(caller, 'PRICE_EXISTS');
      throw e;
    }
  }

  private async refuse(caller: Caller, code: string): Promise<never> {
    await this.record(caller, 'ai_cost.refused', undefined, 'refused', { code });
    throw new Error(code);
  }

  /** Run the field checks; on a refusal write a "refused" audit entry (field names only, never values) and pass the error on. */
  private async checked<T>(caller: Caller, check: () => T): Promise<T> {
    try {
      return check();
    } catch (e) {
      const fields = (e as { fields?: FieldProblem[] }).fields;
      await this.record(caller, 'ai_cost.refused', undefined, 'refused', { code: (e as Error).message, fields: fields?.map((f) => f.field) });
      throw e;
    }
  }

  private record(caller: Caller, action: string, targetId: string | undefined, result: AuditEntryInput['result'], detail: Record<string, unknown>): Promise<void> {
    return this.audit.write({ actorId: caller.userId, action, tenantId: caller.tenantId, targetId, result, detail });
  }
}
