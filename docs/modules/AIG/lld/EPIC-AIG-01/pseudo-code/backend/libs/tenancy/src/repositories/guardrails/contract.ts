/**
 * @file    contract.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The contract of the guardrail settings. In plain words: what the service may ask of the database and nothing more.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/guardrails/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-012
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-15, API-AIG-16
 * @subtask  ST-AIG01-012-BE-03
 */


import type { GuardrailInput, GuardrailSettings } from '../../guardrail-rules';

export interface GuardrailTx { readonly kind: 'guardrail-tx' }
/** `platform` for the platform row, otherwise the tenant identifier. */
export interface GuardrailRecord extends GuardrailSettings { scopeKey: string; updatedAt: Date; updatedBy: string }
export interface GuardrailToSave { scopeKey: string; tenantId?: string; settings: GuardrailSettings; actorId: string }

export interface GuardrailsRepository {
  inTransaction<T>(work: (tx: GuardrailTx) => Promise<T>): Promise<T>;
  find(scopeKey: string, tx?: GuardrailTx): Promise<GuardrailRecord | undefined>;
  /** Make the row when there is none, otherwise replace its settings. */
  save(tx: GuardrailTx, input: GuardrailToSave): Promise<GuardrailRecord>;
}
export type { GuardrailInput };
