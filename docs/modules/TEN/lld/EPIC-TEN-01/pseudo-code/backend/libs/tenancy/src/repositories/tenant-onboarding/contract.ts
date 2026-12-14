/**
 * @file    contract.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The only code that touches PostgreSQL for these records. In plain words: this reads and saves the records and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/repositories/tenant-onboarding/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-004
 * @subtask ST-TEN01-004-BE-03
 */

export type TenantStatus = 'onboarding' | 'active' | 'suspended' | 'deleting' | 'removed';
export type IsolationTier = 'shared' | 'dedicated_db' | 'dedicated_deployment';

/** One tenant row as the rest of the platform sees it. */
export interface TenantRecord {
  id: string;
  name: string;
  shortCode: string;
  status: TenantStatus;
  isolationTier: IsolationTier;
  region: string;
  planId: string;
  previousStatus?: TenantStatus;
  deletionRequestedAt?: Date;
  deletionDueAt?: Date;
  createdAt: Date;
  createdBy: string;
  updatedAt: Date;
  updatedBy: string;
}

/** What `save` writes. Without `id` it makes a new row; with `id` it changes the fields given. */
export interface TenantToSave {
  id?: string;
  name?: string;
  shortCode?: string;
  status?: TenantStatus;
  isolationTier?: IsolationTier;
  region?: string;
  planId?: string;
  previousStatus?: TenantStatus | null;
  deletionRequestedAt?: Date | null;
  deletionDueAt?: Date | null;
  actorId: string;
}

export interface TenantPage { items: TenantRecord[]; nextCursor?: string }
export interface ListOptions { limit: number; cursor?: string; onlyId?: string }

/** A handle for one open database transaction. Only the repository looks inside it. */
export interface TenantTx { readonly kind: 'tenant-tx' }

/**
 * TenantOnboardingRepository
 * The only code that touches PostgreSQL for these records.
 * In plain words: this reads and saves the records and nothing else does.
 *
 * Errors thrown by `save`: TENANT_NAME_TAKEN, TENANT_SHORT_CODE_TAKEN, PLAN_NOT_FOUND, TENANT_NOT_FOUND.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-004; workflows W22, W23; frd FR-152.1, FR-152.2, FR-152.3, FR-152.4; contracts none
 * @story    US-TEN01-004
 * @subtask  ST-TEN01-004-BE-03
 * @contract API-TEN-02
 * @ac       AC-TEN-01, AC-TEN-02, AC-SEC-PADM-04-01, AC-SEC-PADM-04-02, AC-SEC-PADM-04-03, AC-SEC-PADM-04-04, AC-SEC-PADM-04-05, AC-SEC-PADM-04-06, AC-SEC-PADM-04-07
 */
export interface TenantOnboardingRepository {
  /** Run `work` in one transaction: all its writes stay, or none do. */
  inTransaction<T>(work: (tx: TenantTx) => Promise<T>): Promise<T>;
  /** Read one row; undefined when there is none. */
  find(id: string, tx?: TenantTx): Promise<TenantRecord | undefined>;
  /** Read a page in a stable order (created time, then id); `onlyId` limits the read to one tenant. */
  list(options: ListOptions): Promise<TenantPage>;
  /** Write the row inside the caller's transaction; return the saved row. */
  save(tx: TenantTx, input: TenantToSave): Promise<TenantRecord>;
  /** Mark the row removed (soft delete) inside the caller's transaction. */
  remove(tx: TenantTx, id: string, actorId: string): Promise<TenantRecord>;
}
