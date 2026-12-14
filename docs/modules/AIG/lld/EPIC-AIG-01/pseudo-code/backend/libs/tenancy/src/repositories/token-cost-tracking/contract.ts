/**
 * @file    contract.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The contract of the price and call records. In plain words: what the service may ask of the database and nothing more.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/token-cost-tracking/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-009
 * @ac       AC-AIG-12, AC-AIG-13, AC-SEC-PADM-12-01, AC-SEC-PADM-12-02, AC-SEC-PADM-12-03, AC-SEC-PADM-12-04
 * @contract API-AIG-11
 * @subtask  ST-AIG01-009-BE-03
 */


export interface PriceRecord { id: string; providerId: string; model: string; inputPriceMicro: number; outputPriceMicro: number; currency: string; validFrom: Date }
export interface PriceToAdd { providerId: string; model: string; inputPriceMicro: number; outputPriceMicro: number; validFrom: Date; actorId: string }
export interface CallToSave {
  tenantId: string; requestId: string; documentId?: string; feature: string; task: string; providerId: string; model: string; promptId?: string; promptVersion?: number;
  inputTokens: number; outputTokens: number; costMicro: number; priced: boolean; cached: boolean; occurredAt: Date;
}
export interface CallRecord extends CallToSave { id: string; currency: string }
/** Which calls a read covers. `toExclusive` is the first moment not covered. */
export interface CostFilter { tenantId?: string; feature?: string; documentId?: string; from?: Date; toExclusive?: Date }
export interface CostTotals { calls: number; inputTokens: number; outputTokens: number; costMicro: number; cachedCalls: number; unpricedCalls: number }
export interface CostGroup extends CostTotals { key: string }
export interface CallPage { items: CallRecord[]; nextCursor?: string }

export interface TokenCostTrackingRepository {
  /** The price valid at `at`: the one with the latest start not after it. */
  findPrice(providerId: string, model: string, at: Date): Promise<PriceRecord | undefined>;
  /** Add a price; a second price with the same provider, model and start is refused with PRICE_EXISTS. */
  addPrice(input: PriceToAdd): Promise<PriceRecord>;
  /** Save a call once per tenant and request; a repeat returns the first record and `created: false`. */
  saveCall(input: CallToSave): Promise<{ record: CallRecord; created: boolean }>;
  totals(filter: CostFilter): Promise<CostTotals>;
  /** Totals per tenant, feature or document (documents without one under the key `none`), highest cost first, at most `limit` groups. */
  groups(filter: CostFilter, by: 'tenant' | 'feature' | 'document', limit: number): Promise<CostGroup[]>;
  listCalls(filter: CostFilter, page: { limit: number; cursor?: string }): Promise<CallPage>;
}
