/**
 * @file    in-memory-feedback-statuses.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The status store in memory. In plain words: the same behaviour as the database store, for tests.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/testing/in-memory-feedback-statuses.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-006
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-05, API-FBK-12, API-FBK-13
 * @subtask  ST-FBK01-006-BE-03
 */


import type { FeedbackStatusRow, FeedbackStatusesRepository, StatusHistoryRow } from '../repositories/feedback-statuses';

export class InMemoryFeedbackStatuses implements FeedbackStatusesRepository {
  readonly statuses: FeedbackStatusRow[] = [];
  readonly changes: StatusHistoryRow[] = [];

  async list(tenantId: string): Promise<FeedbackStatusRow[]> { return this.statuses.filter((s) => s.tenantId === tenantId).sort((a, b) => a.position - b.position).map((s) => ({ ...s })); }
  async replaceAll(tenantId: string, rows: FeedbackStatusRow[]): Promise<void> {
    for (let i = this.statuses.length - 1; i >= 0; i -= 1) if (this.statuses[i].tenantId === tenantId) this.statuses.splice(i, 1);
    this.statuses.push(...rows.map((r) => ({ ...r })));
  }
  async addHistory(row: StatusHistoryRow): Promise<StatusHistoryRow> { this.changes.push({ ...row }); return { ...row }; }
  async history(tenantId: string, feedbackId: string): Promise<StatusHistoryRow[]> {
    return this.changes.filter((c) => c.tenantId === tenantId && c.feedbackId === feedbackId).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || (a.id < b.id ? -1 : 1)).map((c) => ({ ...c }));
  }
}
