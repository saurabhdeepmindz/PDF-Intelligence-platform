/**
 * @file    contract.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * The interface of the tenant key records. In plain words: what the service may ask of the key-reference store. Only references are kept; the key itself lives in the key service (rule B5 for the database).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/repositories/bring-your-own-keys-models/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story   US-TEN01-009
 * @subtask ST-TEN01-009-BE-03
 */

import type { KeyPurpose } from '../../key-rules';
import type { TenantTx } from '../tenant-onboarding';

export interface TenantKeyRecord {
  tenantId: string;
  purpose: KeyPurpose;
  provider?: string;
  keyRef: string;
  origin: 'customer';
  rotatedAt?: Date;
  updatedAt: Date;
  updatedBy: string;
}
export interface TenantKeyToSave { tenantId: string; purpose: KeyPurpose; provider?: string; keyRef: string; rotated: boolean; actorId: string }

export interface TenantKeysRepository {
  /** Read the customer-held key of one purpose (and provider); undefined when the tenant holds none. */
  find(tenantId: string, purpose: KeyPurpose, provider: string | undefined, tx?: TenantTx): Promise<TenantKeyRecord | undefined>;
  /** Make or replace the row inside the caller's transaction (the transaction of the tenant repository). */
  save(tx: TenantTx, input: TenantKeyToSave): Promise<TenantKeyRecord>;
  /** Delete the row inside the caller's transaction. */
  remove(tx: TenantTx, tenantId: string, purpose: KeyPurpose, provider: string | undefined): Promise<void>;
}
