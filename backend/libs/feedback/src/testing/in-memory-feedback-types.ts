/**
 * @file    in-memory-feedback-types.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The feedback types store in memory. In plain words: the same behaviour as the database store, for tests.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/testing/in-memory-feedback-types.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-03
 */


import type { FeedbackTypeRow, FeedbackTypesRepository } from '../repositories/feedback-types';

export class InMemoryFeedbackTypes implements FeedbackTypesRepository {
  readonly rows: FeedbackTypeRow[] = [];

  async list(tenantId: string): Promise<FeedbackTypeRow[]> { return this.rows.filter((r) => r.tenantId === tenantId).sort((a, b) => a.sort - b.sort || a.key.localeCompare(b.key)).map((r) => ({ ...r })); }
  async find(tenantId: string, id: string): Promise<FeedbackTypeRow | undefined> { const r = this.rows.find((x) => x.tenantId === tenantId && x.id === id); return r && { ...r }; }
  async findByKey(tenantId: string, key: string): Promise<FeedbackTypeRow | undefined> { const r = this.rows.find((x) => x.tenantId === tenantId && x.key === key); return r && { ...r }; }
  async seed(rows: FeedbackTypeRow[]): Promise<void> { for (const r of rows) await this.insert(r); }
  async insert(row: FeedbackTypeRow): Promise<boolean> {
    if (this.rows.some((x) => x.tenantId === row.tenantId && x.key === row.key)) return false;
    this.rows.push({ ...row });
    return true;
  }
  async update(row: FeedbackTypeRow): Promise<FeedbackTypeRow> {
    const i = this.rows.findIndex((x) => x.id === row.id);
    this.rows[i] = { ...row };
    return { ...row };
  }
}
