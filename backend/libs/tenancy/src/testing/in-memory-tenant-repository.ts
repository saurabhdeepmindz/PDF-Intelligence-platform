/**
 * @file    in-memory-tenant-repository.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Test-only stand-in for the tenant repository, with the same behaviour as the database one: unique name and short code,
 * a transaction that undoes its writes when it fails, a stable order and an opaque cursor. Not exported from the library door.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @status  built
 */
import type { ListOptions, TenantOnboardingRepository, TenantPage, TenantRecord, TenantToSave, TenantTx } from '../repositories/tenant-onboarding/contract';

export class InMemoryTenantRepository implements TenantOnboardingRepository {
  rows = new Map<string, TenantRecord>();
  planIds = new Set<string>(['11111111-1111-4111-8111-111111111111']);
  private counter = 0;
  /** Other in-memory stores that join this transaction: each returns the function that undoes its writes. */
  participants: Array<() => () => void> = [];
  constructor(private readonly clock: () => number = Date.now) {}

  async inTransaction<T>(work: (tx: TenantTx) => Promise<T>): Promise<T> {
    const before = new Map(this.rows);
    const restores = this.participants.map((snapshot) => snapshot());
    try { return await work({ kind: 'tenant-tx' }); } catch (e) { this.rows = before; restores.forEach((restore) => restore()); throw e; }
  }

  async find(id: string): Promise<TenantRecord | undefined> { return this.rows.get(id); }

  async list(o: ListOptions): Promise<TenantPage> {
    const all = [...this.rows.values()].filter((t) => !o.onlyId || t.id === o.onlyId).sort((a, b) => a.id.localeCompare(b.id));
    const after = o.cursor ? Buffer.from(o.cursor, 'base64url').toString('utf8') : undefined;
    const rest = after ? all.filter((t) => t.id > after) : all;
    const items = rest.slice(0, o.limit);
    return { items, nextCursor: rest.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async save(_tx: TenantTx, input: TenantToSave): Promise<TenantRecord> {
    const now = new Date(this.clock());
    const { id, actorId, ...fields } = input;
    if (!id) {
      for (const t of this.rows.values()) {
        if (t.name === fields.name) throw new Error('TENANT_NAME_TAKEN');
        if (t.shortCode === fields.shortCode) throw new Error('TENANT_SHORT_CODE_TAKEN');
      }
      if (!this.planIds.has(fields.planId as string)) throw new Error('PLAN_NOT_FOUND');
      this.counter += 1;
      const made = { id: `00000000-0000-4000-8000-${String(this.counter).padStart(12, '0')}`, createdAt: now, createdBy: actorId, updatedAt: now, updatedBy: actorId, ...fields } as TenantRecord;
      this.rows.set(made.id, made);
      return made;
    }
    const old = this.rows.get(id);
    if (!old) throw new Error('TENANT_NOT_FOUND');
    for (const t of this.rows.values()) if (t.id !== id && fields.name !== undefined && t.name === fields.name) throw new Error('TENANT_NAME_TAKEN');
    const next: TenantRecord = { ...old, updatedAt: now, updatedBy: actorId };
    for (const [k, v] of Object.entries(fields)) (next as unknown as Record<string, unknown>)[k] = v === null ? undefined : v;
    this.rows.set(id, next);
    return next;
  }

  async remove(tx: TenantTx, id: string, actorId: string): Promise<TenantRecord> { return this.save(tx, { id, status: 'removed', actorId }); }
}
