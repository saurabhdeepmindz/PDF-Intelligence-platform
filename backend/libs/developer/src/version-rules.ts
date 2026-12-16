/**
 * @file    version-rules.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Rules of the API versions. In plain words: the list of versions the platform offers with their state, the notice of an end date, and the change log.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-DEV01-009
 * @ac       AC-DEV-25, AC-DEV-26, AC-SEC-PADM-21-01, AC-SEC-PADM-21-02, AC-SEC-PADM-21-03
 * @contract API-DEV-01
 * @subtask  ST-DEV01-009-BE-02
 */


export type VersionStatus = 'current' | 'deprecated' | 'retired';
export interface ApiVersion { version: string; status: VersionStatus; releasedOn: string; endsOn?: string; changes: { on: string; summary: string }[] }
export interface VersionView { version: string; status: VersionStatus; releasedOn: string; endsOn: string | null; notice: string | null; changes: { on: string; summary: string }[] }

/** {blue}Notice period before an old version ends: 12 months; KCHSL to confirm.{/blue} */
export const DEPRECATION_NOTICE_MONTHS = 12;

/** The versions of the platform interface. New optional items do not make a new version, so the list is short; a change here is a release decision. */
export const API_VERSIONS: readonly ApiVersion[] = [
  { version: 'v1', status: 'current', releasedOn: '2026-12-16', changes: [{ on: '2026-12-16', summary: 'First version of the platform interface.' }] },
];

/** AC-DEV-25: the notice a caller of an old version sees; none for the current version. */
export function noticeOf(v: ApiVersion, now: Date): string | null {
  if (v.status === 'current') return null;
  if (v.status === 'retired') return `Version ${v.version} has ended; use the current version.`;
  if (!v.endsOn) return `Version ${v.version} is deprecated; use the current version.`;
  const days = Math.ceil((Date.parse(`${v.endsOn}T00:00:00Z`) - now.getTime()) / 86_400_000);
  return days > 0 ? `Version ${v.version} ends on ${v.endsOn} (${days} days left); use the current version.` : `Version ${v.version} ended on ${v.endsOn}; use the current version.`;
}

/** AC-DEV-26: the change log, newest first. */
export const viewOf = (v: ApiVersion, now: Date): VersionView => ({
  version: v.version, status: v.status, releasedOn: v.releasedOn, endsOn: v.endsOn ?? null, notice: noticeOf(v, now),
  changes: [...v.changes].sort((a, b) => b.on.localeCompare(a.on)),
});

export function pageOf<T>(all: readonly T[], limit: number, cursor: string | undefined): { items: T[]; nextCursor?: string } {
  let start = 0;
  if (cursor !== undefined) {
    const n = /^o:(\d{1,6})$/.exec(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (!n) throw Object.assign(new Error('CURSOR_INVALID'), {});
    start = Number(n[1]);
  }
  const items = all.slice(start, start + limit);
  const next = start + limit;
  return { items, nextCursor: next < all.length ? Buffer.from(`o:${next}`).toString('base64url') : undefined };
}
