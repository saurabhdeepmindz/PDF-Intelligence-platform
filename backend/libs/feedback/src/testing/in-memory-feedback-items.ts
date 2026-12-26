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


import type { FeedbackItemRow, FeedbackItemsRepository, ItemFilter, SectionCount } from '../repositories/feedback-items';

const fits = (r: FeedbackItemRow, f: ItemFilter): boolean => (!f.documentId || r.documentId === f.documentId) && (!f.sectionId || r.sectionId === f.sectionId) && (!f.status || r.status === f.status) && (!f.type || r.typeKey === f.type)
  && (!f.authorId || r.authorId === f.authorId) && (!f.onlyAuthor || r.authorId === f.onlyAuthor) && (!f.from || r.createdAt >= f.from) && (!f.to || r.createdAt <= f.to);

export class InMemoryFeedbackItems implements FeedbackItemsRepository {
  readonly rows: FeedbackItemRow[] = [];

  async insert(row: FeedbackItemRow): Promise<FeedbackItemRow> { this.rows.push({ ...row }); return { ...row }; }
  async find(tenantId: string, id: string): Promise<FeedbackItemRow | undefined> { const r = this.rows.find((x) => x.tenantId === tenantId && x.id === id); return r && { ...r }; }
  async list(tenantId: string, filter: ItemFilter, limit: number, after?: { at: Date; id: string }): Promise<FeedbackItemRow[]> {
    const newer = (r: FeedbackItemRow) => !after || r.createdAt < after.at || (r.createdAt.getTime() === after.at.getTime() && r.id < after.id);
    return this.rows.filter((r) => r.tenantId === tenantId && fits(r, filter) && newer(r)).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || (a.id < b.id ? 1 : -1)).slice(0, limit).map((r) => ({ ...r }));
  }
  async statusesInUse(tenantId: string): Promise<string[]> { return [...new Set(this.rows.filter((r) => r.tenantId === tenantId).map((r) => r.status))]; }
  async setStatus(tenantId: string, id: string, status: string): Promise<FeedbackItemRow | undefined> {
    const r = this.rows.find((x) => x.tenantId === tenantId && x.id === id);
    if (!r) return undefined;
    r.status = status;
    return { ...r };
  }
  async countBySection(tenantId: string, filter: ItemFilter): Promise<SectionCount[]> {
    const by = new Map<string, SectionCount>();
    for (const r of this.rows.filter((x) => x.tenantId === tenantId && fits(x, filter))) { const k = `${r.documentId}|${r.sectionId}`; const c = by.get(k) ?? { documentId: r.documentId, sectionId: r.sectionId, count: 0 }; c.count += 1; by.set(k, c); }
    return [...by.values()].sort((a, b) => a.documentId.localeCompare(b.documentId) || String(a.sectionId).localeCompare(String(b.sectionId)));
  }
}
