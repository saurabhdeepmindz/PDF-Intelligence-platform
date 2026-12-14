/**
 * @file    in-memory-ai-providers.ts
 * @module  EPIC-AIG-01 AI providers, routing, prompts, cost and quality
 *
 * @description
 * A stand-in of the AI provider records for tests and test mode. In plain words: the same behaviour as the database repository, held in memory, with a transaction that undoes its writes when it fails.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-AIG01-004
 * @subtask  ST-AIG01-004-BE-03
 */
import type { AiProviderRecord, MultiProviderSupportRepository, ProviderChange, ProviderHealth, ProviderPage, ProviderTx, ProviderToCreate } from '../repositories/multi-provider-support';

export class InMemoryAiProviders implements MultiProviderSupportRepository {
  rows = new Map<string, AiProviderRecord>();
  private n = 0;
  async inTransaction<T>(work: (tx: ProviderTx) => Promise<T>): Promise<T> {
    const before = new Map(this.rows);
    try { return await work({ kind: 'provider-tx' }); } catch (e) { this.rows = before; throw e; }
  }
  async find(id: string): Promise<AiProviderRecord | undefined> { return this.rows.get(id); }
  async nameTaken(name: string, exceptId: string | undefined): Promise<boolean> {
    return [...this.rows.values()].some((r) => r.id !== exceptId && r.name.toLowerCase() === name.toLowerCase());
  }
  async count(): Promise<number> { return this.rows.size; }
  async list(o: { limit: number; cursor?: string }): Promise<ProviderPage> {
    const all = [...this.rows.values()].sort((a, b) => a.id.localeCompare(b.id));
    const after = o.cursor ? Buffer.from(o.cursor, 'base64url').toString('utf8') : undefined;
    const rest = after ? all.filter((r) => r.id > after) : all;
    const items = rest.slice(0, o.limit);
    return { items, nextCursor: rest.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async create(_tx: ProviderTx, i: ProviderToCreate): Promise<AiProviderRecord> {
    this.n += 1;
    const now = new Date();
    const made: AiProviderRecord = { id: `00000000-0000-4000-9000-${String(this.n).padStart(12, '0')}`, name: i.name, kind: i.kind, adapter: i.adapter, baseUrl: i.baseUrl, keyRef: i.keyRef, enabled: i.enabled, createdAt: now, updatedAt: now };
    this.rows.set(made.id, made);
    return made;
  }
  async update(_tx: ProviderTx, id: string, c: ProviderChange): Promise<AiProviderRecord> {
    const old = this.rows.get(id);
    if (!old) throw new Error('PROVIDER_NOT_FOUND');
    const next = { ...old, ...(c.name !== undefined ? { name: c.name } : {}), ...(c.baseUrl !== undefined ? { baseUrl: c.baseUrl } : {}), ...(c.keyRef !== undefined ? { keyRef: c.keyRef } : {}), ...(c.enabled !== undefined ? { enabled: c.enabled } : {}), updatedAt: new Date() };
    this.rows.set(id, next);
    return next;
  }
  async remove(_tx: ProviderTx, id: string): Promise<void> {
    if (!this.rows.delete(id)) throw new Error('PROVIDER_NOT_FOUND');
  }
  async setHealth(id: string, health: ProviderHealth, at: Date): Promise<AiProviderRecord> {
    const old = this.rows.get(id);
    if (!old) throw new Error('PROVIDER_NOT_FOUND');
    const next = { ...old, health, healthCheckedAt: at };
    this.rows.set(id, next);
    return next;
  }
}
