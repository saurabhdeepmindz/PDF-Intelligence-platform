/**
 * @file    schedule-request.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The body of a schedule. In plain words: a local date and time to publish and/or to expire, written in the time zone of the tenant; nothing to cancel the schedule.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/schedule-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-008
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-13
 * @subtask  ST-PUB01-008-BE-02
 */


import { isLocalDateTime } from './zoned-time';

export interface Problem { field: string; problem: string }
/** The times as the caller wrote them (YYYY-MM-DDTHH:mm in the time zone of the tenant); null when not given. */
export interface ScheduleInput { publishAt: string | null; expireAt: string | null }

/** The body of PUT schedule: `publish_at` and/or `expire_at`, each a local date and time or null; none given cancels the schedule. */
export function scheduleRequest(input: unknown): ScheduleInput | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return [{ field: 'body', problem: 'send an object with publish_at and/or expire_at' }];
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).find((k) => k !== 'publish_at' && k !== 'expire_at');
  if (extra) return [{ field: extra, problem: 'this field is not part of the contract' }];
  const out: Record<string, string | null> = {};
  for (const [key, field] of [['publishAt', 'publish_at'], ['expireAt', 'expire_at']] as const) {
    const v = o[field];
    if (v === undefined || v === null) { out[key] = null; continue; }
    if (typeof v !== 'string' || !isLocalDateTime(v)) return [{ field, problem: 'give a date and time as YYYY-MM-DDTHH:mm in the time zone of the tenant' }];
    out[key] = v;
  }
  return { publishAt: out.publishAt, expireAt: out.expireAt };
}
