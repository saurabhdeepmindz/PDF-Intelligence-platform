/**
 * @file    in-memory-workspace-repository.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Test-only stand-in of the workspace store. In plain words: keeps workspace rows in memory so the rules can be tested without a database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story   US-TEN01-007
 * @subtask ST-TEN01-007-BE-03
 */

import type { SubTenantsWorkspacesRepository, WorkspacePage, WorkspaceListOptions, WorkspaceRecord, WorkspaceToSave } from '../repositories/sub-tenants-workspaces';
import type { TenantTx } from '../repositories/tenant-onboarding';

export class InMemoryWorkspaceRepository implements SubTenantsWorkspacesRepository {
  rows = new Map<string, WorkspaceRecord>();
  private counter = 0;
  async inTransaction<T>(work: (tx: TenantTx) => Promise<T>): Promise<T> {
    const before = new Map(this.rows);
    try { return await work({ kind: 'tenant-tx' }); } catch (e) { this.rows = before; throw e; }
  }
  async find(tenantId: string, id: string): Promise<WorkspaceRecord | undefined> {
    const r = this.rows.get(id);
    return r && r.tenantId === tenantId ? r : undefined;
  }
  async list(o: WorkspaceListOptions): Promise<WorkspacePage> {
    const all = [...this.rows.values()].filter((r) => r.tenantId === o.tenantId).sort((a, b) => a.id.localeCompare(b.id));
    const after = o.cursor ? Buffer.from(o.cursor, 'base64url').toString('utf8') : undefined;
    const rest = after ? all.filter((r) => r.id > after) : all;
    const items = rest.slice(0, o.limit);
    return { items, nextCursor: rest.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }
  async childCount(tenantId: string, id: string): Promise<number> {
    return [...this.rows.values()].filter((r) => r.tenantId === tenantId && r.parentId === id).length;
  }
  async save(_tx: TenantTx, input: WorkspaceToSave): Promise<WorkspaceRecord> {
    const now = new Date();
    const { id, actorId, ...fields } = input;
    const clash = (name: string | undefined, parent: string | undefined, self?: string): boolean =>
      name !== undefined && [...this.rows.values()].some((r) => r.id !== self && r.tenantId === input.tenantId && r.parentId === parent && r.name.toLowerCase() === name.toLowerCase());
    if (!id) {
      if (clash(fields.name, fields.parentId)) throw new Error('WORKSPACE_NAME_TAKEN');
      this.counter += 1;
      const made = { id: `00000000-0000-4000-9000-${String(this.counter).padStart(12, '0')}`, createdAt: now, createdBy: actorId, updatedAt: now, updatedBy: actorId, ...fields } as WorkspaceRecord;
      this.rows.set(made.id, made);
      return made;
    }
    const old = this.rows.get(id);
    if (!old || old.tenantId !== input.tenantId) throw new Error('WORKSPACE_NOT_FOUND');
    if (clash(fields.name, old.parentId, id)) throw new Error('WORKSPACE_NAME_TAKEN');
    const next = { ...old, ...(fields.name !== undefined ? { name: fields.name } : {}), updatedAt: now, updatedBy: actorId };
    this.rows.set(id, next);
    return next;
  }
  async remove(_tx: TenantTx, tenantId: string, id: string): Promise<void> {
    const r = this.rows.get(id);
    if (!r || r.tenantId !== tenantId) throw new Error('WORKSPACE_NOT_FOUND');
    if ([...this.rows.values()].some((c) => c.parentId === id)) throw new Error('WORKSPACE_NOT_EMPTY');
    this.rows.delete(id);
  }
}
