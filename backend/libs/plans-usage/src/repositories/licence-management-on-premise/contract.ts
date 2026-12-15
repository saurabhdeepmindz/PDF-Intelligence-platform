/**
 * @file    contract.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Contract of the licence records. In plain words: what the licence service asks of the data, with no word of the database in them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/licence-management-on-premise/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-008
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-09, API-USG-10
 * @subtask  ST-USG01-008-BE-03
 */


import type { Limits } from '../../plan-rules';

export interface LicencesTx { readonly kind: 'licences-tx' }
export interface LicenceRecord { id: string; keyDigest: string; customer: string; features: string[]; limits: Limits; issuedAt: Date; expiresAt: Date; activatedAt: Date; version: number }
export interface LicenceToSave { id: string; keyDigest: string; customer: string; features: string[]; limits: Limits; issuedAt: Date; expiresAt: Date; actorId: string }
export interface LicencePage { items: LicenceRecord[]; nextCursor?: string }

export interface LicenceManagementRepository {
  inTransaction<T>(work: (tx: LicencesTx) => Promise<T>): Promise<T>;
  find(id: string, tx?: LicencesTx): Promise<LicenceRecord | undefined>;
  /** Is this key (by digest) already kept under another licence? */
  digestUsedElsewhere(keyDigest: string, exceptId: string, tx?: LicencesTx): Promise<boolean>;
  /** Creates the licence, or replaces the one with this identifier (the version goes up). */
  save(tx: LicencesTx, licence: LicenceToSave): Promise<LicenceRecord>;
  list(o: { limit: number; cursor?: string }): Promise<LicencePage>;
  /** Every licence, for the mode of the installation and the expiry check. */
  all(): Promise<LicenceRecord[]>;
}
