/**
 * @file    in-memory-schedule.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * A schedule repository in memory, for the tests. In plain words: the same behaviour as the database one, without a database.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/testing/in-memory-schedule.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-008
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-13
 * @subtask  ST-PUB01-008-BE-03
 */


import type { ScheduleChange, ScheduleOutcome, ScheduleRepository, ScheduleRow } from '../repositories/scheduled-publishing-expiry';

export class InMemorySchedule implements ScheduleRepository {
  readonly store = new Map<string, ScheduleRow & { expiredAt: Date | null; publishedBy: string | null }>();

  async find(tenantId: string, documentId: string): Promise<ScheduleRow | undefined> {
    const r = this.store.get(documentId);
    return r && r.tenantId === tenantId ? { ...r } : undefined;
  }

  async save(c: ScheduleChange): Promise<ScheduleRow> {
    const had = this.store.get(c.documentId);
    const row = { status: 'unpublished' as const, version: null, revision: null, expiredAt: null, publishedBy: null, ...had, tenantId: c.tenantId, documentId: c.documentId, publishAt: c.publishAt, expireAt: c.expireAt, setBy: c.setBy, setAt: c.setAt };
    this.store.set(c.documentId, row);
    return { ...row };
  }

  async due(now: Date, limit: number): Promise<ScheduleRow[]> {
    return [...this.store.values()].filter((r) => (r.publishAt && r.publishAt <= now) || (r.expireAt && r.expireAt <= now)).slice(0, limit).map((r) => ({ ...r }));
  }

  async apply(o: ScheduleOutcome): Promise<void> {
    const r = this.store.get(o.documentId);
    if (!r || r.tenantId !== o.tenantId) return;
    if (o.clearPublish) r.publishAt = null;
    if (o.clearExpire) r.expireAt = null;
    if (o.publish) Object.assign(r, { status: 'published', version: o.publish.version, revision: o.publish.revision, publishedBy: o.publish.by, expiredAt: null });
    if (o.expire) Object.assign(r, { status: 'expired', expiredAt: o.expire.at });
  }
}
