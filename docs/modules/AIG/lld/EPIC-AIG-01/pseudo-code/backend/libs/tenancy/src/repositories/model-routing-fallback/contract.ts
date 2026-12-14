/**
 * @file    contract.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The contract of the routing records. In plain words: what the service may ask of the database and nothing more.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/model-routing-fallback/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-006
 * @ac       AC-AIG-06, AC-AIG-07, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-06, API-AIG-07
 * @subtask  ST-AIG01-006-BE-03
 */


import type { RoutingRule } from '../../ai-routing-rules';

export interface RoutingTx { readonly kind: 'routing-tx' }
/** `platform` for the platform row, otherwise the tenant identifier. */
export interface RoutingRecord { scopeKey: string; rules: RoutingRule[]; timeoutSeconds: number; forbiddenProviderIds: string[]; updatedAt: Date; updatedBy: string }
export interface RoutingToSave { scopeKey: string; tenantId?: string; rules?: RoutingRule[]; timeoutSeconds?: number; forbiddenProviderIds?: string[]; actorId: string }

export interface ModelRoutingFallbackRepository {
  inTransaction<T>(work: (tx: RoutingTx) => Promise<T>): Promise<T>;
  find(scopeKey: string, tx?: RoutingTx): Promise<RoutingRecord | undefined>;
  /** Make the row when there is none; change only the fields given. */
  save(tx: RoutingTx, input: RoutingToSave): Promise<RoutingRecord>;
}
