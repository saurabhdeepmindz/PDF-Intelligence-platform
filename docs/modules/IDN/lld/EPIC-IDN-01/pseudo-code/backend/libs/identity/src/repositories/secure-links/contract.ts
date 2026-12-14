/**
 * @file    contract.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The contract of the secure link record. In plain words: what the link calls need to read and write, always inside one tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/secure-links/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-013
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20
 * @contract API-DOC-34, API-DOC-35
 * @subtask  ST-IDN01-013-BE-03
 */

import type { LinkPurpose } from '../../secure-link-rules';

export interface LinkTx { readonly kind: 'link-tx' }
export interface SecureLinkRecord { id: string; tenantId: string; documentId: string; purpose: LinkPurpose; expiresAt: Date; cancelledAt?: Date; useCount: number; createdBy: string; createdAt: Date }
export interface SecureLinkToSave { tenantId: string; documentId: string; purpose: LinkPurpose; expiresAt: Date; createdBy: string }

export interface SecureLinksRepository {
  inTransaction<T>(work: (tx: LinkTx) => Promise<T>): Promise<T>;
  save(tx: LinkTx, input: SecureLinkToSave): Promise<SecureLinkRecord>;
  /** One link of this tenant; another tenant's link does not exist. */
  find(tenantId: string, id: string, tx?: LinkTx): Promise<SecureLinkRecord | undefined>;
  /** Note one use (count and time). */
  noteUse(tx: LinkTx, tenantId: string, id: string, at: Date): Promise<void>;
  /** Cancel a link of this tenant; false when it does not exist or is already cancelled. */
  cancel(tx: LinkTx, tenantId: string, id: string, at: Date): Promise<boolean>;
}
