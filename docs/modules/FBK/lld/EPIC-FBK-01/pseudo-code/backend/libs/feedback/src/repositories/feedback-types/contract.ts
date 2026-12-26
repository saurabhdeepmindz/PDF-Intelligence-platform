/**
 * @file    contract.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The contract of the feedback types store. In plain words: what the service may ask of the store and nothing else.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-types/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-03
 */


export interface FeedbackTypeRow {
  id: string; tenantId: string; key: string; label: string; labels: Record<string, string>; retired: boolean; sort: number; createdBy: string | null; createdAt: Date; updatedAt: Date;
}
export interface FeedbackTypesRepository {
  /** Every type of the tenant, in order. */
  list(tenantId: string): Promise<FeedbackTypeRow[]>;
  find(tenantId: string, id: string): Promise<FeedbackTypeRow | undefined>;
  findByKey(tenantId: string, key: string): Promise<FeedbackTypeRow | undefined>;
  /** Adds the rows that are not there yet (the same key twice is ignored, so two first calls at once are safe). */
  seed(rows: FeedbackTypeRow[]): Promise<void>;
  /** Adds a type; false when the key is already used by the tenant. */
  insert(row: FeedbackTypeRow): Promise<boolean>;
  update(row: FeedbackTypeRow): Promise<FeedbackTypeRow>;
}
