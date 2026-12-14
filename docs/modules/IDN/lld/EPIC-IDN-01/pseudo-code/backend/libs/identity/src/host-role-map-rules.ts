/**
 * @file    host-role-map-rules.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * The rules of the host role map. In plain words: what a host role looks like, how many entries a tenant may hold, and how the host roles of a signing-in person become platform roles (an unmapped host role gives nothing).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/host-role-map-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-IDN01-011
 * @ac       AC-IDN-13, AC-IDN-14, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-04
 * @contract API-ACC-13, API-ACC-14
 * @subtask  ST-IDN01-011-BE-02
 */

export interface HostRoleEntry { hostRole: string; roleIds: string[] }

export const MAX_HOST_ENTRIES = 50;
export const MAX_ROLES_PER_HOST_ROLE = 5;
export const MAX_HOST_ROLES_ON_SIGN_IN = 50;
const HOST_ROLE = /^[A-Za-z0-9][A-Za-z0-9 _.:/@-]{0,79}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const hostRoleProblem = (v: unknown): string | undefined => (typeof v === 'string' && HOST_ROLE.test(v) ? undefined : 'holds a host role that is not valid (1 to 80 letters, digits, space or _ . : / @ -)');

/** One entry of the body: exactly `host_role` and `role_ids` (1 to 5 distinct identifiers). Returns a problem text or nothing. */
export function entryProblem(v: unknown): string | undefined {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return 'holds an entry that is not an object';
  const e = v as Record<string, unknown>;
  if (Object.keys(e).some((k) => k !== 'host_role' && k !== 'role_ids')) return 'holds an entry with a field outside the contract';
  const bad = hostRoleProblem(e.host_role);
  if (bad) return bad;
  const ids = e.role_ids;
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > MAX_ROLES_PER_HOST_ROLE) return `holds an entry whose role_ids must hold 1 to ${MAX_ROLES_PER_HOST_ROLE} entries`;
  if (new Set(ids).size !== ids.length || ids.some((i) => typeof i !== 'string' || !UUID.test(i))) return 'holds an entry whose role_ids are not distinct identifiers';
  return undefined;
}

/** True when two entries name the same host role, ignoring letter case. */
export function repeatsHostRole(entries: readonly { host_role: string }[]): boolean {
  return new Set(entries.map((e) => e.host_role.toLowerCase())).size !== entries.length;
}

/**
 * The platform roles for the host roles a person arrives with. A host role with no mapping gives nothing and is returned in `unmapped`
 * so the caller can record it (AC-IDN-13: the platform applies the map as it stands at each sign-in).
 */
export function resolveHostRoles(map: readonly HostRoleEntry[], hostRoles: readonly string[]): { roleIds: string[]; unmapped: string[] } {
  const byName = new Map(map.map((m) => [m.hostRole.toLowerCase(), m.roleIds]));
  const roleIds = new Set<string>();
  const unmapped: string[] = [];
  for (const h of new Set(hostRoles)) {
    const hit = byName.get(h.toLowerCase());
    if (!hit) unmapped.push(h); else hit.forEach((r) => roleIds.add(r));
  }
  return { roleIds: [...roleIds].sort(), unmapped };
}
