/**
 * @file    audience-request.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * The body of a change of audience. In plain words: all users, or chosen roles and groups named by the consuming application; nothing else is accepted.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/libs/publishing/src/audience-request.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-PUB01-002
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04
 * @contract API-REV-11, API-REV-12
 * @subtask  ST-PUB01-002-BE-02
 */


export interface Problem { field: string; problem: string }
export type AudienceMode = 'all' | 'selected';
export interface AudienceInput { mode: AudienceMode; roles: string[]; groups: string[] }
export const MAX_NAMES = 50;
export const MAX_NAME = 100;
/** A role or group name as the consuming application writes it: letters, digits, spaces and . _ : / @ - . */
export const NAME = /^[\p{L}\p{N}][\p{L}\p{N} ._:/@-]*$/u;

function names(field: string, v: unknown): string[] | Problem {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v) || v.length > MAX_NAMES) return { field, problem: `give a list of up to ${MAX_NAMES} names` };
  const out: string[] = [];
  for (const x of v) {
    if (typeof x !== 'string') return { field, problem: 'every name must be text' };
    const t = x.trim();
    if (t.length === 0 || t.length > MAX_NAME || !NAME.test(t)) return { field, problem: `every name must be 1 to ${MAX_NAME} characters: letters, digits, spaces and . _ : / @ -` };
    if (!out.includes(t)) out.push(t);
  }
  return out;
}

/** The body of PUT audience: `mode` (all or selected, required) and, for selected, `roles` and/or `groups` with at least one name; for all, no names. */
export function audienceRequest(input: unknown): AudienceInput | Problem[] {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return [{ field: 'body', problem: 'send an object with mode' }];
  const o = input as Record<string, unknown>;
  const extra = Object.keys(o).find((k) => k !== 'mode' && k !== 'roles' && k !== 'groups');
  if (extra) return [{ field: extra, problem: 'this field is not part of the contract' }];
  if (o.mode !== 'all' && o.mode !== 'selected') return [{ field: 'mode', problem: 'give all or selected' }];
  const roles = names('roles', o.roles);
  if (!Array.isArray(roles)) return [roles];
  const groups = names('groups', o.groups);
  if (!Array.isArray(groups)) return [groups];
  if (o.mode === 'all' && (roles.length > 0 || groups.length > 0)) return [{ field: roles.length > 0 ? 'roles' : 'groups', problem: 'names are only for mode selected' }];
  if (o.mode === 'selected' && roles.length + groups.length === 0) return [{ field: 'roles', problem: 'give at least one role or group, or use mode all' }];
  return { mode: o.mode, roles, groups };
}
