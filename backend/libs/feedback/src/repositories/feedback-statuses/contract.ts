/**
 * @file    contract.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The contract of the status store. In plain words: what the rest of the code may ask of the statuses of a tenant and of the history of changes.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-statuses/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-006
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-05, API-FBK-12, API-FBK-13
 * @subtask  ST-FBK01-006-BE-03
 */


export interface FeedbackStatusRow { tenantId: string; key: string; label: string; closed: boolean; position: number }
export interface StatusHistoryRow { id: string; tenantId: string; feedbackId: string; fromStatus: string; toStatus: string; actorId: string; note: string | null; createdAt: Date }

export interface FeedbackStatusesRepository {
  /** In order. */
  list(tenantId: string): Promise<FeedbackStatusRow[]>;
  /** Replaces the whole ordered list of the tenant in one step. */
  replaceAll(tenantId: string, rows: FeedbackStatusRow[]): Promise<void>;
  addHistory(row: StatusHistoryRow): Promise<StatusHistoryRow>;
  /** Oldest first. */
  history(tenantId: string, feedbackId: string): Promise<StatusHistoryRow[]>;
}
