/**
 * @file    scheduled-publishing-expiry.service.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Schedules a publication and an expiry, and runs what is due. In plain words: a publisher picks a date and time (in the time zone of the tenant) to publish an approved document and/or to take it off; the schedule can be changed or cancelled until it runs; a scheduled job calls runDue to carry out what has come due; an expired document stays stored.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/services/scheduled-publishing-expiry.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-001
 * @ac       AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-09, API-REV-10
 * @subtask  ST-PUB01-008-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { ScheduleRepository, ScheduleRow } from '../repositories/scheduled-publishing-expiry';
import { scheduleRequest } from '../schedule-request';
import { localToUtc, utcToLocal } from '../zoned-time';
import { ownDocument, refusing } from './publishing-access';
import type { PublishableSource } from './publishing-access';

/** The time zone of a tenant (its setting time_zone). */
export interface TenantZones { of(tenantId: string): Promise<string> }
export interface ScheduleAnswer { documentId: string; timeZone: string; publishAt: string | null; publishAtUtc: Date | null; expireAt: string | null; expireAtUtc: Date | null; status: string; setBy: string | null; setAt: Date | null; changed: boolean }
export interface DueResult { published: number; expired: number; skipped: number }
/** How far ahead a schedule may be set. */
export const MAX_DAYS_AHEAD = 3650;
const DAY = 86400000;
const same = (a: Date | null, b: Date | null): boolean => (a?.getTime() ?? null) === (b?.getTime() ?? null);

/**
 * ScheduledPublishingExpiryService
 * Holds the business rules of the story.
 * In plain words: the times are written in the tenant's time zone and kept as exact moments; they must be in the future, the expiry after the publication; only an approved document can be scheduled; the same call with no times cancels the schedule; the clock is always passed in, never read from the system.
 *
 * @rtm      epic EPIC-PUB-01; stories US-PUB01-008; contracts API-REV-13
 * @story    US-PUB01-008
 * @contract API-REV-13
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35
 * @owasp   A01 AC-SEC-PUB-01
 * @owasp   A03 AC-SEC-PUB-02
 * @owasp   A09 AC-SEC-PUB-04
 */
export class ScheduledPublishingExpiryService {
  constructor(
    private readonly source: PublishableSource,
    private readonly schedules: ScheduleRepository,
    private readonly zones: TenantZones,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-REV-13 @ac AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-35 */
  setSchedule(caller: Caller, params: unknown, input: unknown): Promise<ScheduleAnswer> {
    return refusing(this.audit, caller, async () => {
      const doc = await ownDocument(this.source, caller, params);
      const q = scheduleRequest(input);
      if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
      const zone = await this.zones.of(caller.tenantId);
      const now = this.now();
      const at = (field: 'publish_at' | 'expire_at', local: string | null): Date | null => {
        if (local === null) return null;
        const t = localToUtc(local, zone);
        if (!t) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem: `${local} does not exist in the time zone ${zone}` }] });
        if (t <= now) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem: 'must be in the future' }] });
        if (t.getTime() - now.getTime() > MAX_DAYS_AHEAD * DAY) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field, problem: `must be within ${MAX_DAYS_AHEAD} days` }] });
        return t;
      };
      const publishAt = at('publish_at', q.publishAt);
      const expireAt = at('expire_at', q.expireAt);
      if (publishAt && expireAt && expireAt <= publishAt) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'expire_at', problem: 'must be after publish_at' }] });
      const had = await this.schedules.find(caller.tenantId, doc.documentId);
      if ((publishAt || expireAt) && doc.status !== 'approved') throw Object.assign(new Error('NOT_APPROVED'), { hint: 'Only a review that has completed all its approvals can be scheduled.' });
      if (same(had?.publishAt ?? null, publishAt) && same(had?.expireAt ?? null, expireAt)) return this.answer(doc.documentId, zone, had, false);
      const row = await this.schedules.save({ tenantId: caller.tenantId, documentId: doc.documentId, publishAt, expireAt, setBy: caller.userId, setAt: now });
      await this.audit.write({ actorId: caller.userId, action: publishAt || expireAt ? 'publication.scheduled' : 'publication.schedule_cancelled', tenantId: caller.tenantId, result: 'success', targetId: doc.documentId, detail: { publish: !!publishAt, expire: !!expireAt, had_publish: !!had?.publishAt, had_expire: !!had?.expireAt } });
      return this.answer(doc.documentId, zone, row, true);
    });
  }

  /** @ac AC-PUB-31, AC-PUB-32, AC-PUB-34 Carries out every schedule that has come due: publishes an approved document, takes an expired one off publication (it stays stored). Called by the scheduled job with the clock; one failing document never stops the others. */
  async runDue(now: Date, limit = 100): Promise<DueResult> {
    const out: DueResult = { published: 0, expired: 0, skipped: 0 };
    for (const row of await this.schedules.due(now, limit)) {
      try { this.add(out, await this.runOne(row, now)); } catch { out.skipped += 1; }
    }
    return out;
  }

  private add(out: DueResult, r: keyof DueResult): void { out[r] += 1; }

  private async runOne(row: ScheduleRow, now: Date): Promise<keyof DueResult> {
    const actor = row.setBy ?? 'system';
    const wasLive = row.status === 'published';
    const publishDue = !!row.publishAt && row.publishAt <= now;
    const expireDue = !!row.expireAt && row.expireAt <= now;
    const base = { tenantId: row.tenantId, documentId: row.documentId, clearPublish: publishDue, clearExpire: expireDue };
    let published = false;
    if (publishDue && !expireDue) {
      const doc = await this.source.find(row.tenantId, row.documentId);
      if (doc && doc.status === 'approved') {
        await this.schedules.apply({ ...base, clearExpire: false, publish: { version: doc.version, revision: doc.revision, by: actor, at: now } });
        await this.audit.write({ actorId: actor, action: 'publication.published', tenantId: row.tenantId, result: 'success', targetId: row.documentId, detail: { version: doc.version, revision: doc.revision, replaced: wasLive, scheduled: true } });
        published = true;
      } else {
        await this.audit.write({ actorId: actor, action: 'publication.schedule_failed', tenantId: row.tenantId, result: 'refused', targetId: row.documentId, detail: { code: doc ? 'NOT_APPROVED' : 'NOT_FOUND' } });
        await this.schedules.apply({ ...base, clearExpire: false });
        return 'skipped';
      }
    }
    if (!expireDue) return published ? 'published' : 'skipped';
    const live = published || wasLive;
    await this.schedules.apply({ ...base, clearPublish: publishDue && !published, ...(live ? { expire: { at: now } } : {}) });
    if (live) await this.audit.write({ actorId: actor, action: 'publication.expired', tenantId: row.tenantId, result: 'success', targetId: row.documentId, detail: { version: row.version } });
    return live ? 'expired' : 'skipped';
  }

  private answer(documentId: string, zone: string, r: ScheduleRow | undefined, changed: boolean): ScheduleAnswer {
    const local = (d: Date | null): string | null => (d ? utcToLocal(d, zone) : null);
    return { documentId, timeZone: zone, publishAt: local(r?.publishAt ?? null), publishAtUtc: r?.publishAt ?? null, expireAt: local(r?.expireAt ?? null), expireAtUtc: r?.expireAt ?? null, status: r?.status ?? 'unpublished', setBy: r?.setBy ?? null, setAt: r?.setAt ?? null, changed };
  }
}
