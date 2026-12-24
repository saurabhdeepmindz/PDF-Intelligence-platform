/**
 * @file    audience-policy.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The rule that decides whether a reader is in the audience. In plain words: all users, or the reader holds one of the chosen roles or belongs to one of the chosen groups; names are compared as the consuming application supplies them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/audience-policy.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-002
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-11, API-REV-12
 * @subtask  ST-PUB01-002-BE-02
 */


export interface Audience { mode: 'all' | 'selected'; roles: readonly string[]; groups: readonly string[] }
/** The roles and groups of the reader, as the consuming application sends them with the request. */
export interface Reader { roles: readonly string[]; groups: readonly string[] }
export const EVERYONE: Audience = { mode: 'all', roles: [], groups: [] };

/** Whether the reader is in the audience. A document with a selected audience is closed to a reader who sends no role or group. Called every time a document is opened, not only when it is listed. */
export function mayRead(audience: Audience, reader: Reader): boolean {
  if (audience.mode === 'all') return true;
  return reader.roles.some((r) => audience.roles.includes(r)) || reader.groups.some((g) => audience.groups.includes(g));
}
