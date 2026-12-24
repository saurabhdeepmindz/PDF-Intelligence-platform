/**
 * @file    database.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The only code that touches PostgreSQL for schedules. In plain words: this reads, saves and applies the schedule of a document and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/repositories/scheduled-publishing-expiry/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-008
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-13
 * @subtask  ST-PUB01-008-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import type { PublicationStatus } from '../publish-unpublish';
import type { ScheduleChange, ScheduleOutcome, ScheduleRepository, ScheduleRow } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Data = { tenantId: string; documentId: string; status: string; scheduledPublishAt: Date | null; scheduledExpireAt: Date | null; scheduleBy: string | null; scheduleAt: Date | null; version: number | null; revision: number | null };
const rowOf = (r: Data): ScheduleRow => ({ tenantId: r.tenantId, documentId: r.documentId, status: r.status as PublicationStatus, publishAt: r.scheduledPublishAt, expireAt: r.scheduledExpireAt, setBy: r.scheduleBy, setAt: r.scheduleAt, version: r.version, revision: r.revision });

export class PrismaScheduleRepository implements ScheduleRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, documentId: string): Promise<ScheduleRow | undefined> {
    if (!UUID.test(documentId)) return undefined;
    const r = await this.db.documentPublication.findFirst({ where: { id: documentId, tenantId } });
    return r ? rowOf(r) : undefined;
  }

  async save(c: ScheduleChange): Promise<ScheduleRow> {
    const data = { scheduledPublishAt: c.publishAt, scheduledExpireAt: c.expireAt, scheduleBy: c.setBy, scheduleAt: c.setAt };
    const r = await this.db.documentPublication.upsert({ where: { id: c.documentId }, create: { id: c.documentId, tenantId: c.tenantId, documentId: c.documentId, ...data }, update: { ...data, updatedAt: new Date() } });
    return rowOf(r);
  }

  async due(now: Date, limit: number): Promise<ScheduleRow[]> {
    const rows = await this.db.documentPublication.findMany({ where: { OR: [{ scheduledPublishAt: { lte: now } }, { scheduledExpireAt: { lte: now } }] }, orderBy: [{ updatedAt: 'asc' }, { id: 'asc' }], take: limit });
    return rows.map(rowOf);
  }

  async apply(o: ScheduleOutcome): Promise<void> {
    const data: Record<string, unknown> = { updatedAt: new Date() };
    if (o.clearPublish) data.scheduledPublishAt = null;
    if (o.clearExpire) data.scheduledExpireAt = null;
    if (o.publish) Object.assign(data, { status: 'published', version: o.publish.version, revision: o.publish.revision, publishedBy: o.publish.by, publishedAt: o.publish.at, expiredAt: null });
    if (o.expire) Object.assign(data, { status: 'expired', expiredAt: o.expire.at });
    await this.db.documentPublication.updateMany({ where: { id: o.documentId, tenantId: o.tenantId }, data });
  }
}
