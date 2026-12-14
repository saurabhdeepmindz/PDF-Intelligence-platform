/**
 * @file    contract.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The interface of the workspace records. In plain words: what the service may ask of the workspace store; only the database class behind it touches PostgreSQL (rule B5). Every call names the tenant, so another tenant's row cannot be reached.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/repositories/sub-tenants-workspaces/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-007
 * @subtask ST-TEN01-007-BE-03
 */

import type { WorkspaceKind } from '../../workspace-rules';
import type { TenantTx } from '../tenant-onboarding';

export interface WorkspaceRecord {
  id: string;
  tenantId: string;
  parentId?: string;
  name: string;
  kind: WorkspaceKind;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
}
export interface WorkspaceToSave { id?: string; tenantId: string; parentId?: string; name?: string; kind?: WorkspaceKind; actorId: string }
export interface WorkspacePage { items: WorkspaceRecord[]; nextCursor?: string }
export interface WorkspaceListOptions { tenantId: string; limit: number; cursor?: string }

export interface SubTenantsWorkspacesRepository {
  /** Run `work` in one transaction: all its writes stay, or none do. */
  inTransaction<T>(work: (tx: TenantTx) => Promise<T>): Promise<T>;
  /** Read one row of this tenant; undefined when there is none (also when the id belongs to another tenant). */
  find(tenantId: string, id: string, tx?: TenantTx): Promise<WorkspaceRecord | undefined>;
  /** A page of this tenant's workspaces in a stable order (created time, then id). */
  list(options: WorkspaceListOptions): Promise<WorkspacePage>;
  /** How many workspaces sit directly under this one. */
  childCount(tenantId: string, id: string, tx?: TenantTx): Promise<number>;
  /** Make or change a row inside the caller's transaction; throws WORKSPACE_NAME_TAKEN or WORKSPACE_NOT_FOUND. */
  save(tx: TenantTx, input: WorkspaceToSave): Promise<WorkspaceRecord>;
  /** Delete one row of this tenant; throws WORKSPACE_NOT_FOUND. */
  remove(tx: TenantTx, tenantId: string, id: string): Promise<void>;
}
