/**
 * @file    in-memory-guardrails.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * A stand-in of the guardrail settings for tests and test mode. In plain words: the same behaviour as the database repository, held in memory, with a transaction that undoes its writes when it fails.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-012
 * @ac       AC-AIG-20, AC-AIG-21, AC-AIG-22, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-15, API-AIG-16
 * @subtask  ST-AIG01-012-BE-03
 */


import type { GuardrailRecord, GuardrailToSave, GuardrailTx, GuardrailsRepository } from '../repositories/guardrails';

export class InMemoryGuardrails implements GuardrailsRepository {
  rows = new Map<string, GuardrailRecord>();
  async inTransaction<T>(work: (tx: GuardrailTx) => Promise<T>): Promise<T> {
    const before = new Map(this.rows);
    try { return await work({ kind: 'guardrail-tx' }); } catch (e) { this.rows = before; throw e; }
  }
  async find(scopeKey: string): Promise<GuardrailRecord | undefined> { return this.rows.get(scopeKey); }
  async save(_tx: GuardrailTx, i: GuardrailToSave): Promise<GuardrailRecord> {
    const next: GuardrailRecord = { ...i.settings, scopeKey: i.scopeKey, updatedAt: new Date(), updatedBy: i.actorId };
    this.rows.set(i.scopeKey, next);
    return next;
  }
}
