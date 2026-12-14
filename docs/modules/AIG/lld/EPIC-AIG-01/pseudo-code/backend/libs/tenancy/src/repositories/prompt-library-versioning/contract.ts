/**
 * @file    contract.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * The contract of the prompt records. In plain words: what the service may ask of the database and nothing more.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @lld-file      docs/modules/AIG/lld/EPIC-AIG-01/LLD-EPIC-AIG-01-ai-gateway-and-prompts-v0.1.md
 * @pseudo-source docs/modules/AIG/lld/EPIC-AIG-01/pseudo-code/backend/libs/tenancy/src/repositories/prompt-library-versioning/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AIG01-007
 * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @subtask  ST-AIG01-007-BE-03
 */


import type { PromptState } from '../../prompt-rules';

export interface PromptTx { readonly kind: 'prompt-tx' }
export interface PromptRecord {
  id: string; scopeKey: string; tenantId?: string; task: string; documentType?: string; slot: string; version: number; text: string; state: PromptState;
  createdBy: string; createdAt: Date; approvedBy?: string; approvedAt?: Date;
}
export interface PromptToCreate { scopeKey: string; tenantId?: string; task: string; documentType?: string; text: string; actorId: string }
/** Which rows a list reads: every version of one scope, or only the active versions of another. */
export interface PromptScopeRead { scopeKey: string; onlyActive: boolean }
export interface PromptListOptions { scopes: PromptScopeRead[]; task?: string; documentType?: string; state?: PromptState; limit: number; cursor?: string }
export interface PromptPage { items: PromptRecord[]; nextCursor?: string }

export interface PromptLibraryVersioningRepository {
  inTransaction<T>(work: (tx: PromptTx) => Promise<T>): Promise<T>;
  find(id: string, tx?: PromptTx): Promise<PromptRecord | undefined>;
  findActive(scopeKey: string, slot: string): Promise<PromptRecord | undefined>;
  count(scopeKey: string, tx?: PromptTx): Promise<number>;
  list(options: PromptListOptions): Promise<PromptPage>;
  /** Save the next version of the slot as a draft; the version number is the highest so far plus one. */
  create(tx: PromptTx, input: PromptToCreate): Promise<PromptRecord>;
  /** Make the version the active one of its slot and retire the one that was active; both in the caller's transaction. */
  activate(tx: PromptTx, id: string, actorId: string): Promise<PromptRecord>;
}
