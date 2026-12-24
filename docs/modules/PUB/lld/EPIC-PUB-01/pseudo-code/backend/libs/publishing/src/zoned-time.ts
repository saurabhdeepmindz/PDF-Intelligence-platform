/**
 * @file    zoned-time.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Dates and times in the time zone of the tenant. In plain words: turns a local date and time ("2026-12-31T09:30") in a named time zone into one exact moment, and back; a time that does not exist is refused.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/zoned-time.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-008
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-13
 * @subtask  ST-PUB01-008-BE-02
 */


const LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

/** The local date and time of an instant in a zone, as YYYY-MM-DDTHH:mm. */
export function utcToLocal(at: Date, zone: string): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(at).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

const asUtc = (local: string): number => { const m = LOCAL.exec(local) as RegExpExecArray; return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]); };
const offsetAt = (instant: number, zone: string): number => asUtc(utcToLocal(new Date(instant), zone)) - instant;

/** Whether the text is a real calendar date and time written as YYYY-MM-DDTHH:mm. */
export function isLocalDateTime(text: string): boolean {
  const m = LOCAL.exec(text);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
  return utcToLocal(d, 'UTC') === text;
}

/** The moment a local date and time means in a zone. A time that is skipped when the clocks go forward is refused (null); a time that happens twice when they go back means the first one. */
export function localToUtc(local: string, zone: string): Date | null {
  if (!isLocalDateTime(local)) return null;
  const naive = asUtc(local);
  const found = [...new Set([naive - offsetAt(naive, zone), naive - offsetAt(naive - offsetAt(naive, zone), zone), naive - offsetAt(naive - 86400000, zone), naive - offsetAt(naive + 86400000, zone)])]
    .filter((t) => utcToLocal(new Date(t), zone) === local).sort((a, b) => a - b);
  return found.length > 0 ? new Date(found[0]) : null;
}
