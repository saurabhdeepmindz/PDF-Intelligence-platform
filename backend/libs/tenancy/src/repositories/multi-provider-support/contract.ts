/**
 * @file    contract.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The contract of the AI provider records. In plain words: what the service may ask of the database and nothing more.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/multi-provider-support/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-004
 * @ac       AC-AIG-01, AC-AIG-02, AC-AIG-03, AC-SEC-PADM-10-01 to AC-SEC-PADM-10-05
 * @contract API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05
 * @subtask  ST-AIG01-004-BE-03
 */


import type { ProviderAdapter, ProviderKind } from '../../ai-provider-rules';

export interface ProviderTx { readonly kind: 'provider-tx' }
export type ProviderHealth = 'ok' | 'unreachable' | 'refused';
export interface AiProviderRecord {
  id: string; name: string; kind: ProviderKind; adapter: ProviderAdapter; baseUrl?: string; keyRef?: string; enabled: boolean;
  health?: ProviderHealth; healthCheckedAt?: Date; createdAt: Date; updatedAt: Date;
}
export interface ProviderToCreate { name: string; kind: ProviderKind; adapter: ProviderAdapter; baseUrl?: string; keyRef?: string; enabled: boolean; actorId: string }
export interface ProviderChange { name?: string; baseUrl?: string; keyRef?: string; enabled?: boolean; actorId: string }
export interface ProviderPage { items: AiProviderRecord[]; nextCursor?: string }

export interface MultiProviderSupportRepository {
  inTransaction<T>(work: (tx: ProviderTx) => Promise<T>): Promise<T>;
  find(id: string, tx?: ProviderTx): Promise<AiProviderRecord | undefined>;
  /** Name taken, ignoring capitals. */
  nameTaken(name: string, exceptId: string | undefined, tx: ProviderTx): Promise<boolean>;
  count(tx: ProviderTx): Promise<number>;
  list(o: { limit: number; cursor?: string }): Promise<ProviderPage>;
  create(tx: ProviderTx, input: ProviderToCreate): Promise<AiProviderRecord>;
  /** Throws PROVIDER_NOT_FOUND when there is no such provider. */
  update(tx: ProviderTx, id: string, change: ProviderChange): Promise<AiProviderRecord>;
  remove(tx: ProviderTx, id: string): Promise<void>;
  setHealth(id: string, health: ProviderHealth, at: Date): Promise<AiProviderRecord>;
}
