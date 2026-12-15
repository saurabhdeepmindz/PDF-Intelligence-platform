/**
 * @file    contract.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Contract of the statement records. In plain words: what the statement service asks of the data, with no word of the database in them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/usage-reports-export/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-007
 * @ac       AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-07, API-USG-08
 * @subtask  ST-USG01-007-BE-03
 */


import type { AdjustmentLine, StatementLine } from '../../statement-rules';

export interface StatementsTx { readonly kind: 'statements-tx' }
export interface AdjustmentRecord { id: string; statementId: string; lines: AdjustmentLine[]; reason: string; issuedAt: Date }
export interface StatementRecord { id: string; tenantId: string; period: string; lines: StatementLine[]; issuedAt: Date; adjustments: AdjustmentRecord[] }
export interface StatementPage { items: StatementRecord[]; nextCursor?: string }

export interface UsageReportsExportRepository {
  inTransaction<T>(work: (tx: StatementsTx) => Promise<T>): Promise<T>;
  /** Makes the statement of a tenant for a month; returns undefined when it exists already (an issued statement is never replaced). */
  issue(tx: StatementsTx, s: { tenantId: string; period: string; lines: StatementLine[]; actorId: string }): Promise<StatementRecord | undefined>;
  find(id: string, tx?: StatementsTx): Promise<StatementRecord | undefined>;
  addAdjustment(tx: StatementsTx, a: { statementId: string; lines: AdjustmentLine[]; reason: string; actorId: string }): Promise<AdjustmentRecord>;
  /** Newest month first; one tenant, or all when `tenantId` is empty. */
  list(o: { tenantId?: string; period?: string; limit: number; cursor?: string }): Promise<StatementPage>;
  /** All statements of a month, with their adjustments, for an export. */
  forExport(o: { tenantId?: string; period: string }): Promise<StatementRecord[]>;
  tenantExists(tenantId: string): Promise<boolean>;
}
