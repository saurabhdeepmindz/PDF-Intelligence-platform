/**
 * @file    in-memory-feedback-items.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The feedback store in memory. In plain words: the same behaviour as the database store, for tests.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/testing/in-memory-feedback-items.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-002
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-01
 * @subtask  ST-FBK01-002-BE-03
 */


import type { FeedbackItemRow, FeedbackItemsRepository } from '../repositories/feedback-items';

export class InMemoryFeedbackItems implements FeedbackItemsRepository {
  readonly rows: FeedbackItemRow[] = [];

  async insert(row: FeedbackItemRow): Promise<FeedbackItemRow> { this.rows.push({ ...row }); return { ...row }; }
  async find(tenantId: string, id: string): Promise<FeedbackItemRow | undefined> { const r = this.rows.find((x) => x.tenantId === tenantId && x.id === id); return r && { ...r }; }
}
