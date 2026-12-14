/**
 * @file    in-memory-prompts.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * A stand-in of the prompt records for tests and test mode. In plain words: the same behaviour as the database repository, held in memory, with a transaction that undoes its writes when it fails.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-007
 * @ac       AC-AIG-08, AC-SEC-AIG-01, AC-SEC-AIG-02, AC-SEC-AIG-03, AC-SEC-AIG-04
 * @contract API-AIG-08, API-AIG-09, API-AIG-10
 * @subtask  ST-AIG01-007-BE-03
 */


import { slotOf } from '../prompt-rules';
import type { PromptLibraryVersioningRepository, PromptListOptions, PromptPage, PromptRecord, PromptToCreate, PromptTx } from '../repositories/prompt-library-versioning';

export class InMemoryPrompts implements PromptLibraryVersioningRepository {
  rows = new Map<string, PromptRecord>();
  private n = 0;
  async inTransaction<T>(work: (tx: PromptTx) => Promise<T>): Promise<T> {
    const before = new Map([...this.rows].map(([k, v]) => [k, { ...v }]));
    try { return await work({ kind: 'prompt-tx' }); } catch (e) { this.rows = before; throw e; }
  }
  async find(id: string): Promise<PromptRecord | undefined> { return this.rows.get(id); }
  async findActive(scopeKey: string, slot: string): Promise<PromptRecord | undefined> {
    return [...this.rows.values()].find((r) => r.scopeKey === scopeKey && r.slot === slot && r.state === 'active');
  }
  async count(scopeKey: string): Promise<number> { return [...this.rows.values()].filter((r) => r.scopeKey === scopeKey).length; }
  async list(o: PromptListOptions): Promise<PromptPage> {
    const all = [...this.rows.values()]
      .filter((r) => o.scopes.some((s) => s.scopeKey === r.scopeKey && (!s.onlyActive || r.state === 'active')))
      .filter((r) => (!o.task || r.task === o.task) && (!o.documentType || r.documentType === o.documentType) && (!o.state || r.state === o.state))
      .sort((a, b) => a.id.localeCompare(b.id));
    const after = o.cursor ? Buffer.from(o.cursor, 'base64url').toString('utf8') : undefined;
    const rest = after ? all.filter((r) => r.id > after) : all;
    const items = rest.slice(0, o.limit);
    return { items, nextCursor: rest.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async create(_tx: PromptTx, i: PromptToCreate): Promise<PromptRecord> {
    this.n += 1;
    const slot = slotOf(i.task, i.documentType);
    const top = Math.max(0, ...[...this.rows.values()].filter((r) => r.scopeKey === i.scopeKey && r.slot === slot).map((r) => r.version));
    const made: PromptRecord = { id: `00000000-0000-4000-a000-${String(this.n).padStart(12, '0')}`, scopeKey: i.scopeKey, tenantId: i.tenantId, task: i.task, documentType: i.documentType, slot, version: top + 1, text: i.text, state: 'draft', createdBy: i.actorId, createdAt: new Date() };
    this.rows.set(made.id, made);
    return made;
  }
  async activate(_tx: PromptTx, id: string, actorId: string): Promise<PromptRecord> {
    const t = this.rows.get(id);
    if (!t) throw new Error('PROMPT_NOT_FOUND');
    for (const r of this.rows.values()) if (r.scopeKey === t.scopeKey && r.slot === t.slot && r.state === 'active') this.rows.set(r.id, { ...r, state: 'retired' });
    const next: PromptRecord = { ...t, state: 'active', approvedBy: actorId, approvedAt: new Date() };
    this.rows.set(id, next);
    return next;
  }
}
