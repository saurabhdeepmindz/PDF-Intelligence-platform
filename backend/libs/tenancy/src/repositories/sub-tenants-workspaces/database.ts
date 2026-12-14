/**
 * @file    database.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The PostgreSQL class of the workspace records. In plain words: the only code that reads and writes the workspaces table; every query names the tenant and uses bound values.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/repositories/sub-tenants-workspaces/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-007
 * @subtask ST-TEN01-007-BE-03
 */

import { Prisma } from '@pdf/db';
import type { PrismaClient } from '@pdf/db';
import type { WorkspaceKind } from '../../workspace-rules';
import type { TenantTx } from '../tenant-onboarding';
import type { SubTenantsWorkspacesRepository, WorkspaceListOptions, WorkspacePage, WorkspaceRecord, WorkspaceToSave } from './contract';

interface Handle extends TenantTx { client: Prisma.TransactionClient }
type Row = Awaited<ReturnType<PrismaClient['workspace']['findUniqueOrThrow']>>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * PrismaSubTenantsWorkspacesRepository
 * The only code that touches PostgreSQL for workspaces.
 * In plain words: reads and saves workspace rows of one tenant; a row of another tenant looks like it does not exist.
 *
 * @story    US-TEN01-007
 * @subtask  ST-TEN01-007-BE-03
 * @ac       AC-TEN-08, AC-SEC-TEN-02
 */
export class PrismaSubTenantsWorkspacesRepository implements SubTenantsWorkspacesRepository {
  constructor(private readonly db: PrismaClient) {}

  async inTransaction<T>(work: (tx: TenantTx) => Promise<T>): Promise<T> {
    return this.db.$transaction(async (client) => work({ kind: 'tenant-tx', client } as Handle));
  }

  async find(tenantId: string, id: string, tx?: TenantTx): Promise<WorkspaceRecord | undefined> {
    const row = await this.client(tx).workspace.findFirst({ where: { id, tenantId } });
    return row ? this.toRecord(row) : undefined;
  }

  async list(o: WorkspaceListOptions): Promise<WorkspacePage> {
    const after = this.cursorToId(o.cursor);
    const rows = await this.db.workspace.findMany({
      where: { tenantId: o.tenantId }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take: o.limit + 1,
      ...(after ? { cursor: { id: after }, skip: 1 } : {}),
    });
    const items = rows.slice(0, o.limit).map((r) => this.toRecord(r));
    return { items, nextCursor: rows.length > o.limit ? Buffer.from(items[items.length - 1].id).toString('base64url') : undefined };
  }

  async childCount(tenantId: string, id: string, tx?: TenantTx): Promise<number> {
    return this.client(tx).workspace.count({ where: { tenantId, parentId: id } });
  }

  async save(tx: TenantTx, input: WorkspaceToSave): Promise<WorkspaceRecord> {
    const client = (tx as Handle).client;
    try {
      const { id, tenantId, actorId, parentId, ...fields } = input;
      if (!id) return this.toRecord(await client.workspace.create({ data: { tenantId, parentId: parentId ?? null, name: fields.name as string, kind: fields.kind as string, createdBy: actorId, updatedBy: actorId } }));
      const hit = await client.workspace.updateMany({ where: { id, tenantId }, data: { ...fields, updatedBy: actorId, updatedAt: new Date() } });
      if (hit.count === 0) throw new Error('WORKSPACE_NOT_FOUND');
      return this.toRecord(await client.workspace.findUniqueOrThrow({ where: { id } }));
    } catch (e) {
      throw this.named(e);
    }
  }

  async remove(tx: TenantTx, tenantId: string, id: string): Promise<void> {
    try {
      const hit = await (tx as Handle).client.workspace.deleteMany({ where: { id, tenantId } });
      if (hit.count === 0) throw new Error('WORKSPACE_NOT_FOUND');
    } catch (e) {
      throw this.named(e);
    }
  }

  private client(tx?: TenantTx): Prisma.TransactionClient | PrismaClient { return tx ? (tx as Handle).client : this.db; }

  private cursorToId(cursor: string | undefined): string | undefined {
    if (!cursor) return undefined;
    const id = Buffer.from(cursor, 'base64url').toString('utf8');
    if (!UUID.test(id)) throw new Error('CURSOR_INVALID');
    return id;
  }

  /** Turn a database refusal into a named error of the contract file; anything else passes on unchanged. */
  private named(e: unknown): unknown {
    if (!(e instanceof Prisma.PrismaClientKnownRequestError)) return e;
    if (e.code === 'P2002') return new Error('WORKSPACE_NAME_TAKEN');
    if (e.code === 'P2003') return new Error('WORKSPACE_NOT_EMPTY');
    if (e.code === 'P2025') return new Error('WORKSPACE_NOT_FOUND');
    return e;
  }

  private toRecord(r: Row): WorkspaceRecord {
    return { id: r.id, tenantId: r.tenantId, parentId: r.parentId ?? undefined, name: r.name, kind: r.kind as WorkspaceKind, createdAt: r.createdAt, createdBy: r.createdBy, updatedAt: r.updatedAt, updatedBy: r.updatedBy };
  }
}
